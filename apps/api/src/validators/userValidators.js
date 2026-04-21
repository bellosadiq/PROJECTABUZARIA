const { z } = require('zod');

const staffRoles = ['lecturer', 'hod', 'registry', 'admin'];

const createUserSchema = z.object({
  username: z.string().trim().min(3, 'Username is required.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
  email: z.string().trim().email('A valid email is required.'),
  fullName: z.string().trim().min(3, 'Full name is required.'),
  role: z.enum(staffRoles),
  isActive: z.boolean().optional().default(true),
});

const updateUserSchema = z.object({
  username: z.string().trim().min(3, 'Username is required.').optional(),
  password: z.string().min(8, 'Password must be at least 8 characters.').optional(),
  email: z.string().trim().email('A valid email is required.').optional(),
  fullName: z.string().trim().min(3, 'Full name is required.').optional(),
  role: z.enum(staffRoles).optional(),
  isActive: z.boolean().optional(),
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

function validateCreateUserPayload(payload) {
  return mapValidationResult(createUserSchema.safeParse(payload));
}

function validateUpdateUserPayload(payload) {
  return mapValidationResult(updateUserSchema.safeParse(payload));
}

module.exports = {
  validateCreateUserPayload,
  validateUpdateUserPayload,
};
