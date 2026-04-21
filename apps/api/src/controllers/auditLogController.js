const { asyncHandler } = require('../utils/asyncHandler');
const { serializeAuditLog } = require('../utils/auditLogSerializer');
const { listAuditLogs } = require('../services/auditLogService');

const listAuditLogsController = asyncHandler(async (req, res) => {
  const auditLogs = await listAuditLogs(req.query);

  res.status(200).json({
    auditLogs: auditLogs.map(serializeAuditLog),
  });
});

module.exports = { listAuditLogsController };
