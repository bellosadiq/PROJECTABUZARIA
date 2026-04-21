const Course = require('../models/Course');
const Result = require('../models/Result');
const { AppError } = require('../utils/appError');
const { classifyDegree } = require('../utils/grading');
const { getCourseSheet, getStudentResultSummary } = require('./resultService');

async function getTranscriptReport({ user, studentId }) {
  const summary = await getStudentResultSummary({ user, studentId });

  return {
    student: summary.student,
    cumulative: {
      ...summary.cumulative,
      classification: classifyDegree(summary.cumulative.cgpa),
    },
    semesters: summary.semesters,
    generatedAt: new Date().toISOString(),
  };
}

function buildTranscriptPdfPayload(transcript) {
  return {
    generatedAt: transcript.generatedAt,
    student: {
      fullName: transcript.student.userId?.fullName || transcript.student.user?.fullName || '-',
      matricNumber: transcript.student.matricNumber,
      program: transcript.student.program,
      departmentName: transcript.student.departmentId?.name || transcript.student.department?.name || '-',
    },
    cumulative: transcript.cumulative,
    semesters: transcript.semesters,
  };
}

async function getCourseReport({ user, courseId, session, semester }) {
  if (!courseId) {
    throw new AppError('Course id is required.', 400);
  }

  const sheet = await getCourseSheet({ user, courseId, session, semester });
  const course = await Course.findById(courseId)
    .populate('departmentId')
    .populate('lecturerId');

  if (!course) {
    throw new AppError('Course not found.', 404);
  }

  const resultIds = sheet.rows.map((row) => row.result?._id).filter(Boolean);
  const results = resultIds.length > 0 ? await Result.find({ _id: { $in: resultIds } }) : [];

  const gradeDistribution = results.reduce((accumulator, result) => {
    accumulator[result.grade] = (accumulator[result.grade] || 0) + 1;
    return accumulator;
  }, {});

  const totalRegistered = sheet.rows.length;
  const totalEntered = results.length;
  const approvedCount = results.filter((result) => result.status === 'approved').length;
  const passCount = results.filter((result) => result.grade !== 'F').length;
  const averageScore =
    results.length > 0
      ? Number(
          (
            results.reduce((sum, result) => sum + result.totalScore, 0) / results.length
          ).toFixed(2),
        )
      : 0;

  return {
    course,
    session: sheet.session,
    semester: sheet.semester,
    summary: {
      totalRegistered,
      totalEntered,
      approvedCount,
      pendingCount: totalRegistered - approvedCount,
      passCount,
      failCount: totalEntered - passCount,
      averageScore,
      gradeDistribution,
    },
    rows: sheet.rows,
    generatedAt: new Date().toISOString(),
  };
}

function buildCourseReportPdfPayload(report) {
  return {
    generatedAt: report.generatedAt,
    session: report.session,
    semester: report.semester,
    course: {
      courseCode: report.course.courseCode,
      courseTitle: report.course.courseTitle,
      departmentName: report.course.departmentId?.name || report.course.department?.name || '-',
    },
    summary: report.summary,
    rows: report.rows.map((row) => ({
      student: {
        fullName: row.registration.studentId.userId?.fullName || row.registration.student.user?.fullName || '-',
        matricNumber: row.registration.studentId.matricNumber || row.registration.student?.matricNumber || '-',
      },
      result: row.result
        ? {
            caScore: row.result.caScore,
            examScore: row.result.examScore,
            totalScore: row.result.totalScore,
            grade: row.result.grade,
            status: row.result.status,
          }
        : null,
    })),
  };
}

module.exports = {
  getTranscriptReport,
  getCourseReport,
  buildTranscriptPdfPayload,
  buildCourseReportPdfPayload,
};
