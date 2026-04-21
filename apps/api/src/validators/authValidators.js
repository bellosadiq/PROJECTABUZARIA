const { z } = require('zod');

const loginSchema = z.object({
  identifier: z.string().trim().min(3, 'Please enter your username or matric number.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
});

function validateLoginPayload(payload) {
  const result = loginSchema.safeParse(payload);

  if (result.success) {
    return {
      success: true,
      data: result.data,
      errors: {},
    };
  }

  const errors = {};

  for (const issue of result.error.issues) {
    const pathKey = issue.path.join('.') || 'form';
    errors[pathKey] = issue.message;
  }

  return {
    success: false,
    data: null,
    errors,
  };
}

module.exports = { validateLoginPayload };
