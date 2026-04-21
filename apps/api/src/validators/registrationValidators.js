const { z } = require('zod');

const createRegistrationSchema = z.object({
  studentId: z.string().trim().optional(),
  session: z.string().trim().optional(),
  semester: z.coerce.number().int().refine((value) => [1, 2].includes(value), {
    message: 'Semester must be 1 or 2.',
  }),
  courseIds: z.array(z.string().trim().min(1)).min(1, 'Select at least one course.'),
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

function validateCreateRegistrationPayload(payload) {
  return mapValidationResult(createRegistrationSchema.safeParse(payload));
}

module.exports = { validateCreateRegistrationPayload };

