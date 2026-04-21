const { z } = require('zod');

const updateSystemConfigSchema = z.object({
  activeSession: z.string().trim().min(7, 'Active session is required.').optional(),
  maxCreditUnitPerSemester: z.coerce
    .number()
    .int()
    .min(1, 'Credit limit must be at least 1.')
    .optional(),
  registrationOpen: z.boolean().optional(),
  resultEntryOpen: z.boolean().optional(),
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

function validateUpdateSystemConfigPayload(payload) {
  return mapValidationResult(updateSystemConfigSchema.safeParse(payload));
}

module.exports = { validateUpdateSystemConfigPayload };
