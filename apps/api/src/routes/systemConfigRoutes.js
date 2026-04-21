const express = require('express');
const {
  getSystemConfigController,
  updateSystemConfigController,
} = require('../controllers/systemConfigController');
const { authenticate } = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');

const router = express.Router();

router.use(authenticate);

router.get('/', authorize('registry', 'admin'), getSystemConfigController);
router.put('/', authorize('registry', 'admin'), updateSystemConfigController);

module.exports = router;
