const express = require('express');
const {
  createUserController,
  listUsersController,
  updateUserController,
} = require('../controllers/userController');
const { authenticate } = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');

const router = express.Router();

router.use(authenticate);
router.get('/', authorize('registry', 'admin'), listUsersController);
router.post('/', authorize('admin'), createUserController);
router.put('/:id', authorize('admin'), updateUserController);

module.exports = router;
