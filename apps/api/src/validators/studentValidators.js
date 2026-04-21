const { z } = require('zod');

const genderSchema = z.union([z.literal('Male'), z.literal('Female')]);
const dateStringSchema = z
  .string()
  .trim()
  .refine((value) => !Number.isNaN(Date.parse(value)), 'Date of birth is invalid.');

const createStudentSchema = z.object({
  password: z.string().min(8, 'Password must be at least 8 characters.'),
  email: z.string().trim().email('A valid email is required.'),
  fullName: z.string().trim().min(3, 'Full name is required.'),
  program: z.string().trim().min(2, 'Program is required.'),
  departmentId: z.string().trim().min(1, 'Department is required.'),
  level: z.coerce.number().int().min(100, 'Level must be at least 100.'),
  admissionYear: z.coerce.number().int().min(1900, 'Admission year is invalid.'),
  phoneNumber: z.string().trim().optional().or(z.literal('')),
  address: z.string().trim().optional().or(z.literal('')),
  dateOfBirth: dateStringSchema.optional().or(z.literal('')),
  gender: genderSchema.optional(),
});

const updateStudentSchema = z.object({
  email: z.string().trim().email('A valid email is required.').optional(),
  fullName: z.string().trim().min(3, 'Full name is required.').optional(),
  isActive: z.boolean().optional(),
  program: z.string().trim().min(2, 'Program is required.').optional(),
  departmentId: z.string().trim().min(1, 'Department is required.').optional(),
  level: z.coerce.number().int().min(100, 'Level must be at least 100.').optional(),
  admissionYear: z.coerce.number().int().min(1900, 'Admission year is invalid.').optional(),
  phoneNumber: z.string().trim().optional().or(z.literal('')),
  address: z.string().trim().optional().or(z.literal('')),
  dateOfBirth: dateStringSchema.optional().or(z.literal('')),
  gender: genderSchema.optional().nullable(),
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

function normalizeStudentPayload(payload) {
  return {
    ...payload,
    phoneNumber: payload.phoneNumber || null,
    address: payload.address || null,
    dateOfBirth: payload.dateOfBirth ? new Date(payload.dateOfBirth) : null,
    gender: payload.gender || null,
  };
}

function validateCreateStudentPayload(payload) {
  const result = createStudentSchema.safeParse(payload);
  const mapped = mapValidationResult(result);

  if (!mapped.success) {
    return mapped;
  }

  return {
    success: true,
    data: normalizeStudentPayload(mapped.data),
    errors: {},
  };
}

function validateUpdateStudentPayload(payload) {
  const result = updateStudentSchema.safeParse(payload);
  const mapped = mapValidationResult(result);

  if (!mapped.success) {
    return mapped;
  }

  return {
    success: true,
    data: normalizeStudentPayload(mapped.data),
    errors: {},
  };
}

module.exports = {
  validateCreateStudentPayload,
  validateUpdateStudentPayload,
};
