const express = require('express');
const {
  downloadCourseReportPdfController,
  downloadTranscriptPdfController,
  getCourseReportController,
  getTranscriptReportController,
} = require('../controllers/reportController');
const { authenticate } = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');

const router = express.Router();

router.use(authenticate);

router.get(
  '/transcript',
  authorize('student', 'hod', 'registry', 'admin'),
  getTranscriptReportController,
);
router.get(
  '/transcript.pdf',
  authorize('student', 'hod', 'registry', 'admin'),
  downloadTranscriptPdfController,
);
router.get(
  '/course-sheet',
  authorize('lecturer', 'hod', 'registry', 'admin'),
  getCourseReportController,
);
router.get(
  '/course-sheet.pdf',
  authorize('lecturer', 'hod', 'registry', 'admin'),
  downloadCourseReportPdfController,
);

module.exports = router;
