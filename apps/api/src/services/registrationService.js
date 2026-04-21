const Course = require('../models/Course');
const Registration = require('../models/Registration');
const { AppError } = require('../utils/appError');
const { getStudentById, getStudentByUserId } = require('./studentService');
const { getSystemConfig } = require('./systemConfigService');

async function resolveStudentForRegistration(user, requestedStudentId) {
  if (user.role === 'student') {
    return getStudentByUserId(user._id);
  }

  if (!requestedStudentId) {
    throw new AppError('Student id is required for this action.', 400);
  }

  return getStudentById(requestedStudentId);
}

async function listRegistrations({ user, studentId }) {
  const student = await resolveStudentForRegistration(user, studentId);

  return Registration.find({
    studentId: student._id,
    status: 'registered',
  })
    .populate({
      path: 'studentId',
      populate: { path: 'userId' },
    })
    .populate({
      path: 'courseId',
      populate: { path: 'lecturerId' },
    })
    .sort({ createdAt: -1 });
}

async function createRegistrations({ user, payload }) {
  const config = await getSystemConfig();

  if (!config.registrationOpen) {
    throw new AppError('Course registration is currently closed.', 400);
  }

  const student = await resolveStudentForRegistration(user, payload.studentId);
  const targetSession = payload.session || config.activeSession;

  if (targetSession !== config.activeSession) {
    throw new AppError(`Registration is only open for the active session ${config.activeSession}.`, 400);
  }

  const courses = await Course.find({
    _id: { $in: payload.courseIds },
    semester: payload.semester,
  });

  if (courses.length !== payload.courseIds.length) {
    throw new AppError('One or more selected courses are invalid for the chosen semester.', 400);
  }

  const existing = await Registration.find({
    studentId: student._id,
    session: targetSession,
    semester: payload.semester,
    status: 'registered',
  }).populate('courseId');

  const existingCourseIds = new Set(existing.map((item) => item.courseId._id.toString()));
  const duplicate = courses.find((course) => existingCourseIds.has(course._id.toString()));

  if (duplicate) {
    throw new AppError(`Course ${duplicate.courseCode} is already registered.`, 409);
  }

  const currentUnits = existing.reduce(
    (sum, registration) => sum + (registration.courseId?.creditUnit || 0),
    0,
  );
  const newUnits = courses.reduce((sum, course) => sum + course.creditUnit, 0);

  if (currentUnits + newUnits > config.maxCreditUnitPerSemester) {
    throw new AppError(
      `Registration exceeds the semester limit of ${config.maxCreditUnitPerSemester} credit units.`,
      400,
    );
  }

  await Registration.insertMany(
    courses.map((course) => ({
      studentId: student._id,
      courseId: course._id,
      session: targetSession,
      semester: payload.semester,
      status: 'registered',
    })),
  );

  return listRegistrations({ user, studentId: student._id.toString() });
}

async function deleteRegistration({ user, registrationId }) {
  const registration = await Registration.findById(registrationId).populate('studentId');

  if (!registration || registration.status !== 'registered') {
    throw new AppError('Registration not found.', 404);
  }

  if (user.role === 'student') {
    const student = await getStudentByUserId(user._id);

    if (registration.studentId._id.toString() !== student._id.toString()) {
      throw new AppError('Forbidden.', 403);
    }
  }

  registration.status = 'dropped';
  await registration.save();
}

module.exports = {
  listRegistrations,
  createRegistrations,
  deleteRegistration,
};
