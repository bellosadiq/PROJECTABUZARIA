const { z } = require('zod');

const resultEntrySchema = z.object({
  registrationId: z.string().trim().min(1, 'Registration id is required.'),
  caScore: z.coerce.number().min(0, 'CA score is required.').max(30, 'CA score must not exceed 30.'),
  examScore: z.coerce.number().min(0, 'Exam score is required.').max(70, 'Exam score must not exceed 70.'),
});

const saveCourseSheetSchema = z.object({
  session: z.string().trim().optional(),
  semester: z.coerce.number().int().min(1).max(2).optional(),
  mode: z.enum(['draft', 'submitted']).default('draft'),
  overrideApproved: z.boolean().optional().default(false),
  entries: z.array(resultEntrySchema).min(1, 'At least one score entry is required.'),
});

const rejectResultSchema = z.object({
  note: z.string().trim().min(3, 'A rejection note is required.'),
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

function validateSaveCourseSheetPayload(payload) {
  return mapValidationResult(saveCourseSheetSchema.safeParse(payload));
}

function validateRejectResultPayload(payload) {
  return mapValidationResult(rejectResultSchema.safeParse(payload));
}

module.exports = {
  validateSaveCourseSheetPayload,
  validateRejectResultPayload,
};
