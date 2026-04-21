const { AppError } = require('../utils/appError');
const { asyncHandler } = require('../utils/asyncHandler');
const { safeCreateAuditLog } = require('../services/auditLogService');
const { serializeUser } = require('../utils/userSerializer');
const { createUser, listUsers, updateUser } = require('../services/userService');
const {
  validateCreateUserPayload,
  validateUpdateUserPayload,
} = require('../validators/userValidators');

const listUsersController = asyncHandler(async (req, res) => {
  if (req.user.role === 'registry' && req.query.role !== 'lecturer') {
    throw new AppError('Registry can only view lecturer lists from this endpoint.', 403);
  }

  const users = await listUsers(req.query);

  res.status(200).json({
    users: users.map(serializeUser),
  });
});

const createUserController = asyncHandler(async (req, res) => {
  const validation = validateCreateUserPayload(req.body);

  if (!validation.success) {
    throw new AppError('Invalid user payload.', 400, validation.errors);
  }

  const user = await createUser(validation.data);

  await safeCreateAuditLog({
    actor: req.user,
    action: 'user.create',
    entityType: 'user',
    entityId: user._id.toString(),
    description: `Created ${user.role} account ${user.username}.`,
    metadata: {
      username: user.username,
      role: user.role,
      isActive: user.isActive,
    },
  });

  res.status(201).json({
    user: serializeUser(user),
  });
});

const updateUserController = asyncHandler(async (req, res) => {
  const validation = validateUpdateUserPayload(req.body);

  if (!validation.success) {
    throw new AppError('Invalid user update payload.', 400, validation.errors);
  }

  const user = await updateUser(req.params.id, validation.data);

  await safeCreateAuditLog({
    actor: req.user,
    action: 'user.update',
    entityType: 'user',
    entityId: user._id.toString(),
    description: `Updated ${user.role} account ${user.username}.`,
    metadata: {
      username: user.username,
      role: user.role,
      isActive: user.isActive,
    },
  });

  res.status(200).json({
    user: serializeUser(user),
  });
});

module.exports = {
  listUsersController,
  createUserController,
  updateUserController,
};
