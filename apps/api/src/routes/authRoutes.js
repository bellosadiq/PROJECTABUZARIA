const express = require('express');
const {
  loginController,
  meController,
  logoutController,
} = require('../controllers/authController');
const { authenticate } = require('../middleware/authenticate');

const router = express.Router();

router.post('/login', loginController);
router.post('/logout', authenticate, logoutController);
router.get('/me', authenticate, meController);

module.exports = router;
