const { AppError } = require('../utils/appError');
const { asyncHandler } = require('../utils/asyncHandler');
const { serializeCourse } = require('../utils/courseSerializer');
const {
  assignLecturer,
  createCourse,
  deleteCourse,
  listCourses,
  updateCourse,
} = require('../services/courseService');
const {
  validateAssignLecturerPayload,
  validateCreateCoursePayload,
  validateUpdateCoursePayload,
} = require('../validators/courseValidators');

const listCoursesController = asyncHandler(async (req, res) => {
  const courses = await listCourses(req.query, req.user);

  res.status(200).json({
    courses: courses.map(serializeCourse),
  });
});

const createCourseController = asyncHandler(async (req, res) => {
  const validation = validateCreateCoursePayload(req.body);

  if (!validation.success) {
    throw new AppError('Invalid course payload.', 400, validation.errors);
  }

  const course = await createCourse(validation.data);

  res.status(201).json({
    course: serializeCourse(course),
  });
});

const updateCourseController = asyncHandler(async (req, res) => {
  const validation = validateUpdateCoursePayload(req.body);

  if (!validation.success) {
    throw new AppError('Invalid course update payload.', 400, validation.errors);
  }

  const course = await updateCourse(req.params.id, validation.data);

  res.status(200).json({
    course: serializeCourse(course),
  });
});

const deleteCourseController = asyncHandler(async (req, res) => {
  await deleteCourse(req.params.id);

  res.status(200).json({
    message: 'Course deleted successfully.',
  });
});

const assignLecturerController = asyncHandler(async (req, res) => {
  const validation = validateAssignLecturerPayload(req.body);

  if (!validation.success) {
    throw new AppError('Invalid lecturer assignment payload.', 400, validation.errors);
  }

  const course = await assignLecturer(req.params.id, validation.data.lecturerId);

  res.status(200).json({
    course: serializeCourse(course),
  });
});

module.exports = {
  listCoursesController,
  createCourseController,
  updateCourseController,
  deleteCourseController,
  assignLecturerController,
};

