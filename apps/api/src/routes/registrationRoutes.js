const express = require('express');
const {
  createRegistrationsController,
  deleteRegistrationController,
  listRegistrationsController,
} = require('../controllers/registrationController');
const { authenticate } = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');

const router = express.Router();

router.use(authenticate);

router.get('/', authorize('student', 'registry', 'admin'), listRegistrationsController);
router.post('/', authorize('student', 'registry', 'admin'), createRegistrationsController);
router.delete('/:id', authorize('student', 'registry', 'admin'), deleteRegistrationController);

module.exports = router;

