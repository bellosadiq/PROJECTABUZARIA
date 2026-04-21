const express = require('express');
const {
  createDepartmentController,
  listDepartmentsController,
  updateDepartmentController,
} = require('../controllers/departmentController');
const { authenticate } = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');

const router = express.Router();

router.use(authenticate);

router.get('/', listDepartmentsController);
router.post('/', authorize('registry', 'admin'), createDepartmentController);
router.put('/:id', authorize('registry', 'admin'), updateDepartmentController);

module.exports = router;
