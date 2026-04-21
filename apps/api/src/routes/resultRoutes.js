const express = require('express');
const {
  approveResultController,
  getCourseSheetController,
  getResultSummaryController,
  listResultsController,
  rejectResultController,
  saveCourseSheetController,
  verifyResultController,
} = require('../controllers/resultController');
const { authenticate } = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');

const router = express.Router();

router.use(authenticate);

router.get('/', authorize('student', 'lecturer', 'hod', 'registry', 'admin'), listResultsController);
router.get('/summary', authorize('student', 'hod', 'registry', 'admin'), getResultSummaryController);
router.get('/course-sheet', authorize('lecturer', 'hod', 'registry', 'admin'), getCourseSheetController);
router.put('/course-sheet/:courseId', authorize('lecturer', 'registry', 'admin'), saveCourseSheetController);
router.post('/:id/verify', authorize('hod', 'admin'), verifyResultController);
router.post('/:id/approve', authorize('registry', 'admin'), approveResultController);
router.post('/:id/reject', authorize('hod', 'registry', 'admin'), rejectResultController);

module.exports = router;
