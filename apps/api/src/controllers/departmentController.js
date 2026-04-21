const { AppError } = require('../utils/appError');
const { asyncHandler } = require('../utils/asyncHandler');
const { serializeDepartment } = require('../utils/departmentSerializer');
const {
  createDepartment,
  listDepartments,
  updateDepartment,
} = require('../services/departmentService');
const {
  validateCreateDepartmentPayload,
  validateUpdateDepartmentPayload,
} = require('../validators/departmentValidators');

const listDepartmentsController = asyncHandler(async (req, res) => {
  const departments = await listDepartments(req.query);

  res.status(200).json({
    departments: departments.map(serializeDepartment),
  });
});

const createDepartmentController = asyncHandler(async (req, res) => {
  const validation = validateCreateDepartmentPayload(req.body);

  if (!validation.success) {
    throw new AppError('Invalid department payload.', 400, validation.errors);
  }

  const department = await createDepartment(validation.data);

  res.status(201).json({
    department: serializeDepartment(department),
  });
});

const updateDepartmentController = asyncHandler(async (req, res) => {
  const validation = validateUpdateDepartmentPayload(req.body);

  if (!validation.success) {
    throw new AppError('Invalid department update payload.', 400, validation.errors);
  }

  const department = await updateDepartment(req.params.id, validation.data);

  res.status(200).json({
    department: serializeDepartment(department),
  });
});

module.exports = {
  listDepartmentsController,
  createDepartmentController,
  updateDepartmentController,
};

