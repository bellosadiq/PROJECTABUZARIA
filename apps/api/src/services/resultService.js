const Course = require('../models/Course');
const Registration = require('../models/Registration');
const Result = require('../models/Result');
const { AppError } = require('../utils/appError');
const { computeGPA, computeGrade, computeTotalScore } = require('../utils/grading');
const { getStudentById, getStudentByUserId } = require('./studentService');
const { getSystemConfig } = require('./systemConfigService');

const PRIVILEGED_OVERRIDE_ROLES = new Set(['registry', 'admin']);
const VERIFIER_ROLES = new Set(['hod', 'admin']);
const APPROVER_ROLES = new Set(['registry', 'admin']);
const REJECTOR_ROLES = new Set(['hod', 'registry', 'admin']);

function applyResultFilters(query) {
  const filter = {};

  if (query.courseId) {
    filter.courseId = query.courseId;
  }

  if (query.studentId) {
    filter.studentId = query.studentId;
  }

  if (query.status) {
    filter.status = query.status;
  }

  if (query.session) {
    filter.session = query.session;
  }

  if (query.semester) {
    filter.semester = Number(query.semester);
  }

  return filter;
}

async function getCourseForResults(courseId) {
  const course = await Course.findById(courseId)
    .populate('departmentId')
    .populate('lecturerId');

  if (!course) {
    throw new AppError('Course not found.', 404);
  }

  return course;
}

async function ensureCourseAccess(user, courseId) {
  if (!courseId) {
    throw new AppError('Course id is required.', 400);
  }

  const course = await getCourseForResults(courseId);

  if (user.role === 'lecturer' && course.lecturerId?._id?.toString() !== user._id.toString()) {
    throw new AppError('You can only manage results for courses assigned to you.', 403);
  }

  return course;
}

async function resolveStudentForSummary(user, requestedStudentId) {
  if (user.role === 'student') {
    return getStudentByUserId(user._id);
  }

  if (!requestedStudentId) {
    throw new AppError('Student id is required for this action.', 400);
  }

  return getStudentById(requestedStudentId);
}

function sortSummaryKeys(summaryEntries) {
  return [...summaryEntries].sort((left, right) => {
    const [leftSessionStart, leftSemester] = left.key.split('-');
    const [rightSessionStart, rightSemester] = right.key.split('-');

    if (Number(leftSessionStart) !== Number(rightSessionStart)) {
      return Number(leftSessionStart) - Number(rightSessionStart);
    }

    return Number(leftSemester) - Number(rightSemester);
  });
}

async function listResults({ user, query }) {
  const filter = applyResultFilters(query);

  if (user.role === 'student') {
    const student = await getStudentByUserId(user._id);
    filter.studentId = student._id;
    filter.status = 'approved';
  }

  if (user.role === 'lecturer') {
    filter.lecturerId = user._id;
  }

  return Result.find(filter)
    .populate({
      path: 'studentId',
      populate: [{ path: 'userId' }, { path: 'departmentId' }],
    })
    .populate({
      path: 'courseId',
      populate: [{ path: 'departmentId' }, { path: 'lecturerId' }],
    })
    .populate('lecturerId')
    .populate('verifiedBy')
    .populate('approvedBy')
    .populate('rejectedBy')
    .sort({ session: -1, semester: -1, createdAt: -1 });
}

async function getCourseSheet({ user, courseId, session, semester }) {
  const course = await ensureCourseAccess(user, courseId);
  const config = await getSystemConfig();
  const targetSession = session || config.activeSession;
  const targetSemester = semester ? Number(semester) : course.semester;

  const registrations = await Registration.find({
    courseId: course._id,
    session: targetSession,
    semester: targetSemester,
    status: 'registered',
  })
    .populate({
      path: 'studentId',
      populate: [{ path: 'userId' }, { path: 'departmentId' }],
    })
    .sort({ createdAt: 1 });

  const results = await Result.find({
    registrationId: { $in: registrations.map((registration) => registration._id) },
  })
    .populate('verifiedBy')
    .populate('approvedBy')
    .populate('rejectedBy');

  const resultMap = new Map(results.map((result) => [result.registrationId.toString(), result]));

  return {
    course,
    session: targetSession,
    semester: targetSemester,
    rows: registrations.map((registration) => {
      const existingResult = resultMap.get(registration._id.toString());

      return {
        registration,
        result: existingResult || null,
      };
    }),
  };
}

function buildResultState({ mode, currentResult, actorId }) {
  const nextState = {
    updatedBy: actorId,
    verifiedAt: null,
    approvedAt: null,
    rejectedAt: null,
    verifiedBy: null,
    approvedBy: null,
    rejectedBy: null,
    rejectionNote: null,
  };

  if (mode === 'submitted') {
    return {
      ...nextState,
      status: 'submitted',
      submittedAt: new Date(),
    };
  }

  return {
    ...nextState,
    status: 'draft',
    submittedAt: currentResult?.submittedAt || null,
  };
}

async function saveCourseSheet({ user, courseId, payload }) {
  const config = await getSystemConfig();

  if (!config.resultEntryOpen) {
    throw new AppError('Result entry is currently closed.', 400);
  }

  const course = await ensureCourseAccess(user, courseId);
  const targetSession = payload.session || config.activeSession;
  const targetSemester = payload.semester || course.semester;
  const registrationIds = payload.entries.map((entry) => entry.registrationId);

  const registrations = await Registration.find({
    _id: { $in: registrationIds },
    courseId: course._id,
    session: targetSession,
    semester: targetSemester,
    status: 'registered',
  }).populate({
    path: 'studentId',
    populate: [{ path: 'userId' }, { path: 'departmentId' }],
  });

  if (registrations.length !== registrationIds.length) {
    throw new AppError('One or more result rows do not belong to the selected course sheet.', 400);
  }

  const registrationMap = new Map(
    registrations.map((registration) => [registration._id.toString(), registration]),
  );

  const existingResults = await Result.find({
    registrationId: { $in: registrationIds },
  });
  const existingResultMap = new Map(
    existingResults.map((result) => [result.registrationId.toString(), result]),
  );

  for (const entry of payload.entries) {
    const registration = registrationMap.get(entry.registrationId);
    const currentResult = existingResultMap.get(entry.registrationId);

    if (!registration) {
      throw new AppError('Result row could not be resolved.', 400);
    }

    if (
      currentResult?.status === 'approved' &&
      !(payload.overrideApproved && PRIVILEGED_OVERRIDE_ROLES.has(user.role))
    ) {
      throw new AppError(
        'Approved results require an explicit privileged override before editing.',
        409,
      );
    }

    const totalScore = computeTotalScore(entry.caScore, entry.examScore);
    const computedGrade = computeGrade(totalScore);
    const nextState = buildResultState({
      mode: payload.mode,
      currentResult,
      actorId: user._id,
    });

    await Result.findOneAndUpdate(
      { registrationId: registration._id },
      {
        registrationId: registration._id,
        studentId: registration.studentId._id,
        courseId: course._id,
        lecturerId: course.lecturerId?._id || user._id,
        session: targetSession,
        semester: targetSemester,
        caScore: entry.caScore,
        examScore: entry.examScore,
        totalScore,
        grade: computedGrade.grade,
        gradePoint: computedGrade.gradePoint,
        remark: computedGrade.remark,
        ...nextState,
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      },
    );
  }

  return getCourseSheet({
    user,
    courseId,
    session: targetSession,
    semester: targetSemester,
  });
}

async function getResultById(resultId) {
  const result = await Result.findById(resultId)
    .populate({
      path: 'studentId',
      populate: [{ path: 'userId' }, { path: 'departmentId' }],
    })
    .populate({
      path: 'courseId',
      populate: [{ path: 'departmentId' }, { path: 'lecturerId' }],
    })
    .populate('lecturerId')
    .populate('verifiedBy')
    .populate('approvedBy')
    .populate('rejectedBy');

  if (!result) {
    throw new AppError('Result not found.', 404);
  }

  return result;
}

async function verifyResult({ user, resultId }) {
  if (!VERIFIER_ROLES.has(user.role)) {
    throw new AppError('You are not allowed to verify results.', 403);
  }

  const result = await getResultById(resultId);

  if (result.status !== 'submitted') {
    throw new AppError('Only submitted results can move to HOD verification.', 409);
  }

  result.status = 'verified';
  result.verifiedAt = new Date();
  result.verifiedBy = user._id;
  result.rejectedAt = null;
  result.rejectedBy = null;
  result.rejectionNote = null;
  result.updatedBy = user._id;
  await result.save();

  return getResultById(resultId);
}

async function approveResult({ user, resultId }) {
  if (!APPROVER_ROLES.has(user.role)) {
    throw new AppError('You are not allowed to approve results.', 403);
  }

  const result = await getResultById(resultId);

  if (result.status !== 'verified') {
    throw new AppError('Only HOD-verified results can be approved.', 409);
  }

  result.status = 'approved';
  result.approvedAt = new Date();
  result.approvedBy = user._id;
  result.rejectedAt = null;
  result.rejectedBy = null;
  result.rejectionNote = null;
  result.updatedBy = user._id;
  await result.save();

  return getResultById(resultId);
}

async function rejectResult({ user, resultId, note }) {
  if (!REJECTOR_ROLES.has(user.role)) {
    throw new AppError('You are not allowed to reject results.', 403);
  }

  const result = await getResultById(resultId);

  if (!['submitted', 'verified'].includes(result.status)) {
    throw new AppError('Only submitted or verified results can be rejected.', 409);
  }

  const previousStatus = result.status;

  result.status = 'rejected';
  result.rejectedAt = new Date();
  result.rejectedBy = user._id;
  result.rejectionNote = note;
  result.updatedBy = user._id;
  result.verifiedAt = previousStatus === 'submitted' ? null : result.verifiedAt;
  result.verifiedBy = previousStatus === 'submitted' ? null : result.verifiedBy;
  result.approvedAt = null;
  result.approvedBy = null;
  await result.save();

  return getResultById(resultId);
}

async function getStudentResultSummary({ user, studentId }) {
  const student = await resolveStudentForSummary(user, studentId);
  const approvedResults = await Result.find({
    studentId: student._id,
    status: 'approved',
  })
    .populate({
      path: 'courseId',
      populate: [{ path: 'departmentId' }, { path: 'lecturerId' }],
    })
    .sort({ session: 1, semester: 1, createdAt: 1 });

  const groupedSummary = new Map();

  for (const result of approvedResults) {
    const summaryKey = `${result.session.split('/')[0]}-${result.semester}`;
    const existingEntry = groupedSummary.get(summaryKey) || {
      key: summaryKey,
      session: result.session,
      semester: result.semester,
      results: [],
    };

    existingEntry.results.push({
      id: result._id.toString(),
      courseId: result.courseId._id.toString(),
      courseCode: result.courseId.courseCode,
      courseTitle: result.courseId.courseTitle,
      creditUnit: result.courseId.creditUnit,
      caScore: result.caScore,
      examScore: result.examScore,
      totalScore: result.totalScore,
      grade: result.grade,
      gradePoint: result.gradePoint,
      remark: result.remark,
      approvedAt: result.approvedAt,
    });

    groupedSummary.set(summaryKey, existingEntry);
  }

  const semesters = sortSummaryKeys(groupedSummary.values()).map((entry) => {
    const totalUnits = entry.results.reduce((sum, result) => sum + result.creditUnit, 0);
    const totalGradePoints = entry.results.reduce(
      (sum, result) => sum + result.creditUnit * result.gradePoint,
      0,
    );

    return {
      session: entry.session,
      semester: entry.semester,
      totalUnits,
      totalGradePoints: Number(totalGradePoints.toFixed(2)),
      gpa: computeGPA(entry.results),
      results: entry.results,
    };
  });

  const cumulativeUnits = approvedResults.reduce(
    (sum, result) => sum + (result.courseId?.creditUnit || 0),
    0,
  );
  const cumulativeGradePoints = approvedResults.reduce(
    (sum, result) => sum + (result.courseId?.creditUnit || 0) * result.gradePoint,
    0,
  );

  return {
    student,
    cumulative: {
      totalUnits: cumulativeUnits,
      totalGradePoints: Number(cumulativeGradePoints.toFixed(2)),
      cgpa: computeGPA(
        approvedResults.map((result) => ({
          creditUnit: result.courseId?.creditUnit || 0,
          gradePoint: result.gradePoint,
        })),
      ),
    },
    semesters,
  };
}

module.exports = {
  listResults,
  getCourseSheet,
  saveCourseSheet,
  verifyResult,
  approveResult,
  rejectResult,
  getStudentResultSummary,
};
