const { AppError } = require('../utils/appError');
const { asyncHandler } = require('../utils/asyncHandler');
const { serializeStudent } = require('../utils/studentSerializer');
const {
  createStudent,
  getStudentById,
  getStudentByUserId,
  listStudents,
  updateStudent,
} = require('../services/studentService');
const {
  validateCreateStudentPayload,
  validateUpdateStudentPayload,
} = require('../validators/studentValidators');

const listStudentsController = asyncHandler(async (req, res) => {
  const students = await listStudents(req.query);

  res.status(200).json({
    students: students.map(serializeStudent),
  });
});

const createStudentController = asyncHandler(async (req, res) => {
  const validation = validateCreateStudentPayload(req.body);

  if (!validation.success) {
    throw new AppError('Invalid student payload.', 400, validation.errors);
  }

  const student = await createStudent(validation.data);

  res.status(201).json({
    student: serializeStudent(student),
  });
});

const getStudentController = asyncHandler(async (req, res) => {
  const student =
    req.user.role === 'student'
      ? await getStudentByUserId(req.user._id)
      : await getStudentById(req.params.id);

  res.status(200).json({
    student: serializeStudent(student),
  });
});

const updateStudentController = asyncHandler(async (req, res) => {
  const validation = validateUpdateStudentPayload(req.body);

  if (!validation.success) {
    throw new AppError('Invalid student update payload.', 400, validation.errors);
  }

  const student = await updateStudent(req.params.id, validation.data);

  res.status(200).json({
    student: serializeStudent(student),
  });
});

module.exports = {
  listStudentsController,
  createStudentController,
  getStudentController,
  updateStudentController,
};

