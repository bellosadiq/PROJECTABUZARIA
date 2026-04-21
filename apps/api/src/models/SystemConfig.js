const mongoose = require('mongoose');

const systemConfigSchema = new mongoose.Schema(
  {
    activeSession: {
      type: String,
      required: true,
      trim: true,
    },
    maxCreditUnitPerSemester: {
      type: Number,
      default: 24,
      min: 1,
    },
    registrationOpen: {
      type: Boolean,
      default: true,
    },
    resultEntryOpen: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model('SystemConfig', systemConfigSchema);

