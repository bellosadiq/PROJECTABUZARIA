const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    session: {
      type: String,
      required: true,
      trim: true,
    },
    semester: {
      type: Number,
      required: true,
      enum: [1, 2],
    },
    status: {
      type: String,
      enum: ['registered', 'dropped'],
      default: 'registered',
    },
  },
  {
    timestamps: true,
  },
);

registrationSchema.index(
  { studentId: 1, courseId: 1, session: 1, semester: 1 },
  { unique: true },
);

module.exports = mongoose.model('Registration', registrationSchema);

