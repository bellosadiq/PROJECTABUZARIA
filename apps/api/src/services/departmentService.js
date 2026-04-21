const Department = require('../models/Department');
const { AppError } = require('../utils/appError');

function buildDepartmentQuery(query) {
  const filter = {};

  if (query.search) {
    filter.$or = [
      { code: { $regex: query.search, $options: 'i' } },
      { name: { $regex: query.search, $options: 'i' } },
      { faculty: { $regex: query.search, $options: 'i' } },
    ];
  }

  if (query.isActive === 'true') {
    filter.isActive = true;
  }

  if (query.isActive === 'false') {
    filter.isActive = false;
  }

  return filter;
}

async function listDepartments(query = {}) {
  return Department.find(buildDepartmentQuery(query)).sort({ name: 1 });
}

async function getDepartmentById(departmentId) {
  const department = await Department.findById(departmentId);

  if (!department) {
    throw new AppError('Department not found.', 404);
  }

  return department;
}

async function createDepartment(payload) {
  try {
    return await Department.create({
      code: payload.code.toUpperCase(),
      name: payload.name,
      faculty: payload.faculty,
      description: payload.description,
      ...(typeof payload.isActive === 'boolean' ? { isActive: payload.isActive } : {}),
    });
  } catch (error) {
    if (error.code === 11000) {
      throw new AppError('A department with that code or name already exists.', 409);
    }

    throw error;
  }
}

async function updateDepartment(departmentId, payload) {
  const department = await getDepartmentById(departmentId);

  Object.assign(department, {
    ...(payload.code !== undefined ? { code: payload.code.toUpperCase() } : {}),
    ...(payload.name !== undefined ? { name: payload.name } : {}),
    ...(payload.faculty !== undefined ? { faculty: payload.faculty } : {}),
    ...(payload.description !== undefined ? { description: payload.description } : {}),
    ...(typeof payload.isActive === 'boolean' ? { isActive: payload.isActive } : {}),
  });

  try {
    await department.save();
  } catch (error) {
    if (error.code === 11000) {
      throw new AppError('A department with that code or name already exists.', 409);
    }

    throw error;
  }

  return department;
}

module.exports = {
  listDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
};

