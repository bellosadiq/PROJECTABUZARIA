const { AppError } = require('../utils/appError');
const { asyncHandler } = require('../utils/asyncHandler');
const { safeCreateAuditLog } = require('../services/auditLogService');
const { serializeCourse } = require('../utils/courseSerializer');
const { serializeResult } = require('../utils/resultSerializer');
const { serializeStudent } = require('../utils/studentSerializer');
const {
  approveResult,
  getCourseSheet,
  getStudentResultSummary,
  listResults,
  rejectResult,
  saveCourseSheet,
  verifyResult,
} = require('../services/resultService');
const {
  validateRejectResultPayload,
  validateSaveCourseSheetPayload,
} = require('../validators/resultValidators');

function serializeCourseSheetRow(row) {
  return {
    registrationId: row.registration._id.toString(),
    student: serializeStudent(row.registration.studentId),
    result: row.result ? serializeResult(row.result) : null,
  };
}

const listResultsController = asyncHandler(async (req, res) => {
  const results = await listResults({
    user: req.user,
    query: req.query,
  });

  res.status(200).json({
    results: results.map(serializeResult),
  });
});

const getCourseSheetController = asyncHandler(async (req, res) => {
  const sheet = await getCourseSheet({
    user: req.user,
    courseId: req.query.courseId,
    session: req.query.session,
    semester: req.query.semester,
  });

  res.status(200).json({
    course: serializeCourse(sheet.course),
    session: sheet.session,
    semester: sheet.semester,
    rows: sheet.rows.map(serializeCourseSheetRow),
  });
});

const saveCourseSheetController = asyncHandler(async (req, res) => {
  const validation = validateSaveCourseSheetPayload(req.body);

  if (!validation.success) {
    throw new AppError('Invalid result sheet payload.', 400, validation.errors);
  }

  const sheet = await saveCourseSheet({
    user: req.user,
    courseId: req.params.courseId,
    payload: validation.data,
  });

  await safeCreateAuditLog({
    actor: req.user,
    action: validation.data.mode === 'submitted' ? 'result.submit' : 'result.save-draft',
    entityType: 'course-sheet',
    entityId: req.params.courseId,
    description: `Saved ${validation.data.entries.length} result rows for ${sheet.course.courseCode}.`,
    metadata: {
      mode: validation.data.mode,
      entryCount: validation.data.entries.length,
      overrideApproved: Boolean(validation.data.overrideApproved),
      session: sheet.session,
      semester: sheet.semester,
      courseCode: sheet.course.courseCode,
    },
  });

  res.status(200).json({
    course: serializeCourse(sheet.course),
    session: sheet.session,
    semester: sheet.semester,
    rows: sheet.rows.map(serializeCourseSheetRow),
  });
});

const verifyResultController = asyncHandler(async (req, res) => {
  const result = await verifyResult({
    user: req.user,
    resultId: req.params.id,
  });

  await safeCreateAuditLog({
    actor: req.user,
    action: 'result.verify',
    entityType: 'result',
    entityId: result._id.toString(),
    description: `Verified result for ${result.courseId.courseCode}.`,
    metadata: {
      courseCode: result.courseId.courseCode,
      studentId: result.studentId._id.toString(),
      status: result.status,
    },
  });

  res.status(200).json({
    result: serializeResult(result),
  });
});

const approveResultController = asyncHandler(async (req, res) => {
  const result = await approveResult({
    user: req.user,
    resultId: req.params.id,
  });

  await safeCreateAuditLog({
    actor: req.user,
    action: 'result.approve',
    entityType: 'result',
    entityId: result._id.toString(),
    description: `Approved result for ${result.courseId.courseCode}.`,
    metadata: {
      courseCode: result.courseId.courseCode,
      studentId: result.studentId._id.toString(),
      status: result.status,
    },
  });

  res.status(200).json({
    result: serializeResult(result),
  });
});

const rejectResultController = asyncHandler(async (req, res) => {
  const validation = validateRejectResultPayload(req.body);

  if (!validation.success) {
    throw new AppError('Invalid rejection payload.', 400, validation.errors);
  }

  const result = await rejectResult({
    user: req.user,
    resultId: req.params.id,
    note: validation.data.note,
  });

  await safeCreateAuditLog({
    actor: req.user,
    action: 'result.reject',
    entityType: 'result',
    entityId: result._id.toString(),
    description: `Rejected result for ${result.courseId.courseCode}.`,
    metadata: {
      courseCode: result.courseId.courseCode,
      studentId: result.studentId._id.toString(),
      note: validation.data.note,
      status: result.status,
    },
  });

  res.status(200).json({
    result: serializeResult(result),
  });
});

const getResultSummaryController = asyncHandler(async (req, res) => {
  const summary = await getStudentResultSummary({
    user: req.user,
    studentId: req.query.studentId,
  });

  res.status(200).json({
    student: serializeStudent(summary.student),
    cumulative: summary.cumulative,
    semesters: summary.semesters,
  });
});

module.exports = {
  listResultsController,
  getCourseSheetController,
  saveCourseSheetController,
  verifyResultController,
  approveResultController,
  rejectResultController,
  getResultSummaryController,
};
