const { z } = require('zod');

const createCourseSchema = z.object({
  courseCode: z.string().trim().min(3, 'Course code is required.'),
  courseTitle: z.string().trim().min(3, 'Course title is required.'),
  creditUnit: z.coerce.number().int().min(1, 'Credit unit must be at least 1.'),
  departmentId: z.string().trim().min(1, 'Department is required.'),
  level: z.coerce.number().int().min(100, 'Level must be at least 100.'),
  semester: z.coerce.number().int().refine((value) => [1, 2].includes(value), {
    message: 'Semester must be 1 or 2.',
  }),
});

const updateCourseSchema = createCourseSchema.partial();

const assignLecturerSchema = z.object({
  lecturerId: z.string().trim(),
});

function mapValidationResult(result) {
  if (result.success) {
    return { success: true, data: result.data, errors: {} };
  }

  const errors = {};

  for (const issue of result.error.issues) {
    const pathKey = issue.path.join('.') || 'form';
    errors[pathKey] = issue.message;
  }

  return { success: false, data: null, errors };
}

function validateCreateCoursePayload(payload) {
  return mapValidationResult(createCourseSchema.safeParse(payload));
}

function validateUpdateCoursePayload(payload) {
  return mapValidationResult(updateCourseSchema.safeParse(payload));
}

function validateAssignLecturerPayload(payload) {
  return mapValidationResult(assignLecturerSchema.safeParse(payload));
}

module.exports = {
  validateCreateCoursePayload,
  validateUpdateCoursePayload,
  validateAssignLecturerPayload,
};
