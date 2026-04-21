function serializeAuditLog(auditLog) {
  return {
    id: auditLog._id.toString(),
    actorId: auditLog.actorId?._id ? auditLog.actorId._id.toString() : auditLog.actorId?.toString() || null,
    actorName: auditLog.actorName,
    actorRole: auditLog.actorRole,
    action: auditLog.action,
    entityType: auditLog.entityType,
    entityId: auditLog.entityId,
    description: auditLog.description,
    metadata: auditLog.metadata || {},
    createdAt: auditLog.createdAt,
  };
}

module.exports = { serializeAuditLog };
