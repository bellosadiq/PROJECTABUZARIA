const { login } = require('../services/authService');
const { safeCreateAuditLog } = require('../services/auditLogService');
const { AppError } = require('../utils/appError');
const { asyncHandler } = require('../utils/asyncHandler');
const { serializeUser } = require('../utils/userSerializer');
const { validateLoginPayload } = require('../validators/authValidators');

const loginController = asyncHandler(async (req, res) => {
  const validation = validateLoginPayload(req.body);

  if (!validation.success) {
    throw new AppError('Invalid login payload.', 400, validation.errors);
  }

  const result = await login(validation.data);

  await safeCreateAuditLog({
    actor: result.user,
    action: 'auth.login',
    entityType: 'session',
    entityId: result.user.id,
    description: `Successful login for ${result.user.username}.`,
    metadata: {
      role: result.user.role,
    },
  });

  res.status(200).json(result);
});

const meController = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw new AppError('Unauthorized.', 401);
  }

  res.status(200).json({ user: serializeUser(req.user) });
});

const logoutController = asyncHandler(async (req, res) => {
  await safeCreateAuditLog({
    actor: req.user,
    action: 'auth.logout',
    entityType: 'session',
    entityId: req.user._id.toString(),
    description: `Logout for ${req.user.username}.`,
    metadata: {
      role: req.user.role,
    },
  });

  res.status(200).json({
    message: 'Logout successful.',
  });
});

module.exports = {
  loginController,
  meController,
  logoutController,
};
