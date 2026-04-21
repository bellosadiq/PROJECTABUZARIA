function serializeSystemConfig(config) {
  return {
    id: config._id.toString(),
    activeSession: config.activeSession,
    maxCreditUnitPerSemester: config.maxCreditUnitPerSemester,
    registrationOpen: config.registrationOpen,
    resultEntryOpen: config.resultEntryOpen,
    createdAt: config.createdAt,
    updatedAt: config.updatedAt,
  };
}

module.exports = { serializeSystemConfig };
