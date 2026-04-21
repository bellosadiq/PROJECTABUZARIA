const SystemConfig = require('../models/SystemConfig');

function getDefaultSessionLabel() {
  const year = new Date().getFullYear();
  return `${year}/${year + 1}`;
}

async function getSystemConfig() {
  let config = await SystemConfig.findOne();

  if (!config) {
    config = await SystemConfig.create({
      activeSession: getDefaultSessionLabel(),
    });
  }

  return config;
}

async function updateSystemConfig(payload) {
  const config = await getSystemConfig();

  Object.assign(config, {
    ...(payload.activeSession !== undefined ? { activeSession: payload.activeSession } : {}),
    ...(payload.maxCreditUnitPerSemester !== undefined
      ? { maxCreditUnitPerSemester: payload.maxCreditUnitPerSemester }
      : {}),
    ...(payload.registrationOpen !== undefined
      ? { registrationOpen: payload.registrationOpen }
      : {}),
    ...(payload.resultEntryOpen !== undefined
      ? { resultEntryOpen: payload.resultEntryOpen }
      : {}),
  });

  await config.save();
  return config;
}

module.exports = { getSystemConfig, updateSystemConfig };
