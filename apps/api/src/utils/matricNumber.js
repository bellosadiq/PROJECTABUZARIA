const Student = require('../models/Student');

function padSequence(sequence) {
  return String(sequence).padStart(4, '0');
}

async function generateMatricNumber({ departmentCode, admissionYear }) {
  const prefix = `NITT/${departmentCode.toUpperCase()}/${admissionYear}`;
  const lastStudent = await Student.findOne({
    matricNumber: { $regex: `^${prefix}/` },
  }).sort({ matricNumber: -1 });

  let nextSequence = 1;

  if (lastStudent?.matricNumber) {
    const parts = lastStudent.matricNumber.split('/');
    const numericTail = Number(parts[parts.length - 1]);

    if (Number.isFinite(numericTail)) {
      nextSequence = numericTail + 1;
    }
  }

  return `${prefix}/${padSequence(nextSequence)}`;
}

module.exports = { generateMatricNumber };

