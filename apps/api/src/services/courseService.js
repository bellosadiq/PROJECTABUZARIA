const Course = require('../models/Course');
const User = require('../models/User');
const { AppError } = require('../utils/appError');
const { getDepartmentById } = require('./departmentService');

function buildCourseQuery(query, user) {
  const filter = {};

  if (query.department) {
    filter.departmentId = query.department;
  }

  if (query.level) {
    filter.level = Number(query.level);
  }

  if (query.semester) {
    filter.semester = Number(query.semester);
  }

  if (query.search) {
    filter.$or = [
      { courseCode: { $regex: query.search, $options: 'i' } },
      { courseTitle: { $regex: query.search, $options: 'i' } },
    ];
  }

  if (user?.role === 'lecturer') {
    filter.lecturerId = user._id;
  }

  return filter;
}

async function listCourses(query, user) {
  return Course.find(buildCourseQuery(query, user))
    .populate('lecturerId')
    .populate('departmentId')
    .sort({ courseCode: 1 });
}

async function getCourseById(courseId) {
  const course = await Course.findById(courseId)
    .populate('lecturerId')
    .populate('departmentId');

  if (!course) {
    throw new AppError('Course not found.', 404);
  }

  return course;
}

async function createCourse(payload) {
  const department = await getDepartmentById(payload.departmentId);

  try {
    const course = await Course.create({
      courseCode: payload.courseCode.toUpperCase(),
      courseTitle: payload.courseTitle,
      creditUnit: payload.creditUnit,
      departmentId: department._id,
      level: payload.level,
      semester: payload.semester,
    });

    return getCourseById(course._id);
  } catch (error) {
    if (error.code === 11000) {
      throw new AppError('A course with that code already exists.', 409);
    }

    throw error;
  }
}

async function updateCourse(courseId, payload) {
  const course = await getCourseById(courseId);
  let department = null;

  if (payload.departmentId !== undefined) {
    department = await getDepartmentById(payload.departmentId);
  }

  Object.assign(course, {
    ...(payload.courseCode ? { courseCode: payload.courseCode.toUpperCase() } : {}),
    ...(payload.courseTitle ? { courseTitle: payload.courseTitle } : {}),
    ...(payload.creditUnit !== undefined ? { creditUnit: payload.creditUnit } : {}),
    ...(department ? { departmentId: department._id } : {}),
    ...(payload.level !== undefined ? { level: payload.level } : {}),
    ...(payload.semester !== undefined ? { semester: payload.semester } : {}),
  });

  try {
    await course.save();
  } catch (error) {
    if (error.code === 11000) {
      throw new AppError('A course with that code already exists.', 409);
    }

    throw error;
  }

  return getCourseById(courseId);
}

async function deleteCourse(courseId) {
  const course = await getCourseById(courseId);
  await course.deleteOne();
}

async function assignLecturer(courseId, lecturerId) {
  const course = await getCourseById(courseId);

  if (!lecturerId) {
    course.lecturerId = null;
    await course.save();
    return getCourseById(courseId);
  }

  const lecturer = await User.findById(lecturerId);

  if (!lecturer || lecturer.role !== 'lecturer') {
    throw new AppError('Assigned user must be an existing lecturer.', 400);
  }

  course.lecturerId = lecturer._id;
  await course.save();

  return getCourseById(courseId);
}

module.exports = {
  listCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  assignLecturer,
};
