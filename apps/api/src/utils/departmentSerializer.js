function serializeDepartment(department) {
  return {
    id: department._id.toString(),
    code: department.code,
    name: department.name,
    faculty: department.faculty,
    description: department.description,
    isActive: department.isActive,
    createdAt: department.createdAt,
    updatedAt: department.updatedAt,
  };
}

module.exports = { serializeDepartment };

