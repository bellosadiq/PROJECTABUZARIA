const { serializeCourse } = require('./courseSerializer');
const { serializeStudent } = require('./studentSerializer');

function serializeRegistration(registration) {
  return {
    id: registration._id.toString(),
    session: registration.session,
    semester: registration.semester,
    status: registration.status,
    createdAt: registration.createdAt,
    updatedAt: registration.updatedAt,
    student:
      registration.studentId?.matricNumber ? serializeStudent(registration.studentId) : null,
    course: registration.courseId?.courseCode ? serializeCourse(registration.courseId) : null,
  };
}

module.exports = { serializeRegistration };

