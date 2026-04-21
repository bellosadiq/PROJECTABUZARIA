const { z } = require('zod');

const createDepartmentSchema = z.object({
  code: z.string().trim().min(2, 'Department code is required.'),
  name: z.string().trim().min(2, 'Department name is required.'),
  faculty: z.string().trim().min(2, 'Faculty is required.'),
  description: z.string().trim().optional().or(z.literal('')),
  isActive: z.boolean().optional(),
});

const updateDepartmentSchema = createDepartmentSchema.partial();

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

function normalizeDepartmentPayload(payload) {
  return {
    ...payload,
    description: payload.description || null,
  };
}

function validateCreateDepartmentPayload(payload) {
  const mapped = mapValidationResult(createDepartmentSchema.safeParse(payload));

  if (!mapped.success) {
    return mapped;
  }

  return {
    success: true,
    data: normalizeDepartmentPayload(mapped.data),
    errors: {},
  };
}

function validateUpdateDepartmentPayload(payload) {
  const mapped = mapValidationResult(updateDepartmentSchema.safeParse(payload));

  if (!mapped.success) {
    return mapped;
  }

  return {
    success: true,
    data: normalizeDepartmentPayload(mapped.data),
    errors: {},
  };
}

module.exports = {
  validateCreateDepartmentPayload,
  validateUpdateDepartmentPayload,
};

