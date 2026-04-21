const { serializeUser } = require('./userSerializer');
const { serializeDepartment } = require('./departmentSerializer');

function serializeStudent(student) {
  return {
    id: student._id.toString(),
    userId: student.userId?._id ? student.userId._id.toString() : student.userId.toString(),
    matricNumber: student.matricNumber,
    program: student.program,
    department: student.departmentId?._id ? serializeDepartment(student.departmentId) : null,
    faculty: student.faculty,
    level: student.level,
    admissionYear: student.admissionYear,
    phoneNumber: student.phoneNumber,
    address: student.address,
    dateOfBirth: student.dateOfBirth,
    gender: student.gender,
    createdAt: student.createdAt,
    updatedAt: student.updatedAt,
    user: student.userId?.username ? serializeUser(student.userId) : null,
  };
}

module.exports = { serializeStudent };
