const express = require('express');
const { listAuditLogsController } = require('../controllers/auditLogController');
const { authenticate } = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');

const router = express.Router();

router.use(authenticate);
router.get('/', authorize('admin'), listAuditLogsController);

module.exports = router;
