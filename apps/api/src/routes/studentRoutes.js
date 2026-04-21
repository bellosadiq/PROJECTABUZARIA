const express = require('express');
const {
  createStudentController,
  getStudentController,
  listStudentsController,
  updateStudentController,
} = require('../controllers/studentController');
const { authenticate } = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');

const router = express.Router();

router.use(authenticate);

router.get('/', authorize('registry', 'admin'), listStudentsController);
router.post('/', authorize('registry', 'admin'), createStudentController);
router.get('/:id', authorize('registry', 'admin', 'student'), getStudentController);
router.put('/:id', authorize('registry', 'admin'), updateStudentController);

module.exports = router;

