const {
  computeGrade,
  computeGPA,
  computeTotalScore,
  validateScore,
} = require('../src/utils/grading');

describe('computeGrade', () => {
  test.each([
    [75, 'A', 5.0],
    [62, 'B', 4.0],
    [55, 'C', 3.0],
    [47, 'D', 2.0],
    [42, 'E', 1.0],
    [35, 'F', 0.0],
  ])('maps %i to %s / %f', (score, grade, gradePoint) => {
    const result = computeGrade(score);

    expect(result.grade).toBe(grade);
    expect(result.gradePoint).toBe(gradePoint);
  });
});

describe('validateScore', () => {
  test('accepts scores within allowed ranges', () => {
    const result = validateScore(25, 60);

    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual({});
  });

  test('rejects scores outside allowed ranges', () => {
    const result = validateScore(31, 71);

    expect(result.isValid).toBe(false);
    expect(result.errors.caScore).toBeTruthy();
    expect(result.errors.examScore).toBeTruthy();
  });
});

describe('computeTotalScore', () => {
  test('adds CA and exam when both values are valid', () => {
    expect(computeTotalScore(28, 60)).toBe(88);
  });
});

describe('computeGPA', () => {
  test('computes GPA across multiple courses', () => {
    const gpa = computeGPA([
      { gradePoint: 5.0, creditUnit: 3 },
      { gradePoint: 4.0, creditUnit: 2 },
      { gradePoint: 3.0, creditUnit: 3 },
    ]);

    expect(gpa).toBe(4);
  });
});
