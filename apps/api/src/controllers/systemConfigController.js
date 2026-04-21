const { AppError } = require('../utils/appError');
const { asyncHandler } = require('../utils/asyncHandler');
const { safeCreateAuditLog } = require('../services/auditLogService');
const { serializeSystemConfig } = require('../utils/systemConfigSerializer');
const { getSystemConfig, updateSystemConfig } = require('../services/systemConfigService');
const { validateUpdateSystemConfigPayload } = require('../validators/systemConfigValidators');

const getSystemConfigController = asyncHandler(async (_req, res) => {
  const config = await getSystemConfig();

  res.status(200).json({
    config: serializeSystemConfig(config),
  });
});

const updateSystemConfigController = asyncHandler(async (req, res) => {
  const validation = validateUpdateSystemConfigPayload(req.body);

  if (!validation.success) {
    throw new AppError('Invalid system configuration payload.', 400, validation.errors);
  }

  const config = await updateSystemConfig(validation.data);

  await safeCreateAuditLog({
    actor: req.user,
    action: 'system-config.update',
    entityType: 'system-config',
    entityId: config._id.toString(),
    description: `Updated academic configuration for session ${config.activeSession}.`,
    metadata: validation.data,
  });

  res.status(200).json({
    config: serializeSystemConfig(config),
  });
});

module.exports = {
  getSystemConfigController,
  updateSystemConfigController,
};
