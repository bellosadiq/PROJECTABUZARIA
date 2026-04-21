const { serializeCourse } = require('./courseSerializer');
const { serializeStudent } = require('./studentSerializer');
const { serializeUser } = require('./userSerializer');

function serializeResult(result) {
  return {
    id: result._id.toString(),
    session: result.session,
    semester: result.semester,
    caScore: result.caScore,
    examScore: result.examScore,
    totalScore: result.totalScore,
    grade: result.grade,
    gradePoint: result.gradePoint,
    remark: result.remark,
    status: result.status,
    submittedAt: result.submittedAt,
    verifiedAt: result.verifiedAt,
    approvedAt: result.approvedAt,
    rejectedAt: result.rejectedAt,
    rejectionNote: result.rejectionNote,
    createdAt: result.createdAt,
    updatedAt: result.updatedAt,
    student: result.studentId?.matricNumber ? serializeStudent(result.studentId) : null,
    course: result.courseId?.courseCode ? serializeCourse(result.courseId) : null,
    lecturer: result.lecturerId?.username ? serializeUser(result.lecturerId) : null,
    verifiedBy: result.verifiedBy?.username ? serializeUser(result.verifiedBy) : null,
    approvedBy: result.approvedBy?.username ? serializeUser(result.approvedBy) : null,
    rejectedBy: result.rejectedBy?.username ? serializeUser(result.rejectedBy) : null,
  };
}

module.exports = { serializeResult };
