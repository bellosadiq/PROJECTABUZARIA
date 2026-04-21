const { serializeUser } = require('./userSerializer');
const { serializeDepartment } = require('./departmentSerializer');

function serializeCourse(course) {
  return {
    id: course._id.toString(),
    courseCode: course.courseCode,
    courseTitle: course.courseTitle,
    creditUnit: course.creditUnit,
    department: course.departmentId?._id ? serializeDepartment(course.departmentId) : null,
    level: course.level,
    semester: course.semester,
    createdAt: course.createdAt,
    updatedAt: course.updatedAt,
    lecturer: course.lecturerId?.username ? serializeUser(course.lecturerId) : null,
  };
}

module.exports = { serializeCourse };
