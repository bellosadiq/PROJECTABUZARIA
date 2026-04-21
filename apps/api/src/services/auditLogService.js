const AuditLog = require('../models/AuditLog');

async function createAuditLog({
  actor,
  action,
  entityType,
  entityId = null,
  description,
  metadata = {},
}) {
  return AuditLog.create({
    actorId: actor?._id || null,
    actorName: actor?.fullName || 'System',
    actorRole: actor?.role || 'system',
    action,
    entityType,
    entityId,
    description,
    metadata,
  });
}

async function safeCreateAuditLog(payload) {
  try {
    await createAuditLog(payload);
  } catch (error) {
    console.error('Failed to write audit log.', error);
  }
}

async function listAuditLogs(query) {
  const filter = {};

  if (query.action) {
    filter.action = query.action;
  }

  if (query.entityType) {
    filter.entityType = query.entityType;
  }

  if (query.actorRole) {
    filter.actorRole = query.actorRole;
  }

  if (query.search) {
    filter.$or = [
      { actorName: { $regex: query.search, $options: 'i' } },
      { description: { $regex: query.search, $options: 'i' } },
      { entityId: { $regex: query.search, $options: 'i' } },
    ];
  }

  return AuditLog.find(filter)
    .sort({ createdAt: -1 })
    .limit(200);
}

module.exports = {
  createAuditLog,
  safeCreateAuditLog,
  listAuditLogs,
};
