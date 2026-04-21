const express = require('express');
const {
  assignLecturerController,
  createCourseController,
  deleteCourseController,
  listCoursesController,
  updateCourseController,
} = require('../controllers/courseController');
const { authenticate } = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');

const router = express.Router();

router.use(authenticate);

router.get('/', listCoursesController);
router.post('/', authorize('registry', 'admin'), createCourseController);
router.put('/:id', authorize('registry', 'admin'), updateCourseController);
router.delete('/:id', authorize('admin'), deleteCourseController);
router.post('/:id/assign-lecturer', authorize('registry', 'admin'), assignLecturerController);

module.exports = router;

