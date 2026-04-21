const gradingBands = [
  { min: 70, max: 100, grade: 'A', gradePoint: 5.0, remark: 'Excellent' },
  { min: 60, max: 69, grade: 'B', gradePoint: 4.0, remark: 'Very Good' },
  { min: 50, max: 59, grade: 'C', gradePoint: 3.0, remark: 'Good' },
  { min: 45, max: 49, grade: 'D', gradePoint: 2.0, remark: 'Pass' },
  { min: 40, max: 44, grade: 'E', gradePoint: 1.0, remark: 'Pass' },
  { min: 0, max: 39, grade: 'F', gradePoint: 0.0, remark: 'Fail' },
];

function validateScore(caScore, examScore) {
  const errors = {};

  if (!Number.isFinite(caScore) || caScore < 0 || caScore > 30) {
    errors.caScore = 'CA score must be between 0 and 30.';
  }

  if (!Number.isFinite(examScore) || examScore < 0 || examScore > 70) {
    errors.examScore = 'Exam score must be between 0 and 70.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

function computeGrade(totalScore) {
  const band = gradingBands.find(
    ({ min, max }) => totalScore >= min && totalScore <= max,
  );

  if (!band) {
    throw new Error('Total score must be between 0 and 100.');
  }

  return {
    totalScore,
    grade: band.grade,
    gradePoint: band.gradePoint,
    remark: band.remark,
  };
}

function computeTotalScore(caScore, examScore) {
  const validation = validateScore(caScore, examScore);

  if (!validation.isValid) {
    const error = new Error('Invalid score values.');
    error.details = validation.errors;
    throw error;
  }

  return caScore + examScore;
}

function computeGPA(results) {
  if (!Array.isArray(results) || results.length === 0) {
    return 0;
  }

  const totals = results.reduce(
    (accumulator, result) => {
      accumulator.points += result.gradePoint * result.creditUnit;
      accumulator.units += result.creditUnit;
      return accumulator;
    },
    { points: 0, units: 0 },
  );

  if (totals.units === 0) {
    return 0;
  }

  return Number((totals.points / totals.units).toFixed(2));
}

function classifyDegree(cgpa) {
  if (cgpa >= 4.5) {
    return 'Distinction';
  }

  if (cgpa >= 3.5) {
    return 'Upper Credit';
  }

  if (cgpa >= 2.5) {
    return 'Lower Credit';
  }

  if (cgpa >= 1.5) {
    return 'Pass';
  }

  return 'Probation';
}

module.exports = {
  gradingBands,
  validateScore,
  computeGrade,
  computeTotalScore,
  computeGPA,
  classifyDegree,
};
