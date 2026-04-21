const { asyncHandler } = require('../utils/asyncHandler');
const { safeCreateAuditLog } = require('../services/auditLogService');
const { streamPdf } = require('../utils/pdfExport');
const { serializeCourse } = require('../utils/courseSerializer');
const { serializeResult } = require('../utils/resultSerializer');
const { serializeStudent } = require('../utils/studentSerializer');
const {
  buildCourseReportPdfPayload,
  buildTranscriptPdfPayload,
  getCourseReport,
  getTranscriptReport,
} = require('../services/reportService');

const getTranscriptReportController = asyncHandler(async (req, res) => {
  const transcript = await getTranscriptReport({
    user: req.user,
    studentId: req.query.studentId,
  });

  res.status(200).json({
    student: serializeStudent(transcript.student),
    cumulative: transcript.cumulative,
    semesters: transcript.semesters,
    generatedAt: transcript.generatedAt,
  });
});

const getCourseReportController = asyncHandler(async (req, res) => {
  const report = await getCourseReport({
    user: req.user,
    courseId: req.query.courseId,
    session: req.query.session,
    semester: req.query.semester,
  });

  res.status(200).json({
    course: serializeCourse(report.course),
    session: report.session,
    semester: report.semester,
    summary: report.summary,
    rows: report.rows.map((row) => ({
      registrationId: row.registration._id.toString(),
      student: serializeStudent(row.registration.studentId),
      result: row.result ? serializeResult(row.result) : null,
    })),
    generatedAt: report.generatedAt,
  });
});

const downloadTranscriptPdfController = asyncHandler(async (req, res) => {
  const transcript = await getTranscriptReport({
    user: req.user,
    studentId: req.query.studentId,
  });

  const fileName = `transcript-${transcript.student.matricNumber.toLowerCase().replace(/\//g, '-')}.pdf`;

  // Audit before streaming so we don't lose it if stream fails
  await safeCreateAuditLog({
    actor: req.user,
    action: 'report.download.transcript',
    entityType: 'report',
    entityId: transcript.student._id.toString(),
    description: `Downloaded transcript PDF for ${transcript.student.matricNumber}.`,
    metadata: {
      matricNumber: transcript.student.matricNumber,
    },
  });

  streamPdf({
    template: 'transcript',
    payload:  buildTranscriptPdfPayload(transcript),
    fileName,
    res,
  });
});

const downloadCourseReportPdfController = asyncHandler(async (req, res) => {
  const report = await getCourseReport({
    user: req.user,
    courseId: req.query.courseId,
    session:  req.query.session,
    semester: req.query.semester,
  });

  const fileName = `course-sheet-${report.course.courseCode.toLowerCase()}-${report.session.replace(/\//g, '-')}-s${report.semester}.pdf`;

  await safeCreateAuditLog({
    actor: req.user,
    action: 'report.download.course-sheet',
    entityType: 'report',
    entityId: report.course._id.toString(),
    description: `Downloaded course report PDF for ${report.course.courseCode}.`,
    metadata: {
      courseCode: report.course.courseCode,
      session:    report.session,
      semester:   report.semester,
    },
  });

  streamPdf({
    template: 'course-sheet',
    payload:  buildCourseReportPdfPayload(report),
    fileName,
    res,
  });
});

module.exports = {
  getTranscriptReportController,
  getCourseReportController,
  downloadTranscriptPdfController,
  downloadCourseReportPdfController,
};
