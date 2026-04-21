const bcrypt = require('bcryptjs');
const Student = require('../models/Student');
const User = require('../models/User');
const { AppError } = require('../utils/appError');
const { getDepartmentById } = require('./departmentService');
const { generateMatricNumber } = require('../utils/matricNumber');

function buildStudentQuery(query) {
  const filter = {};

  if (query.department) {
    filter.departmentId = query.department;
  }

  if (query.level) {
    filter.level = Number(query.level);
  }

  if (query.program) {
    filter.program = query.program;
  }

  return filter;
}

async function listStudents(query) {
  const filter = buildStudentQuery(query);
  const students = await Student.find(filter)
    .populate('userId')
    .populate('departmentId')
    .sort({ createdAt: -1 });

  if (query.search) {
    const lowered = query.search.toLowerCase();

    return students.filter((student) => {
      const fullName = student.userId?.fullName || '';
      return (
        fullName.toLowerCase().includes(lowered) ||
        student.matricNumber.toLowerCase().includes(lowered) ||
        (student.departmentId?.name || '').toLowerCase().includes(lowered) ||
        (student.departmentId?.code || '').toLowerCase().includes(lowered)
      );
    });
  }

  return students;
}

async function getStudentById(studentId) {
  const student = await Student.findById(studentId)
    .populate('userId')
    .populate('departmentId');

  if (!student) {
    throw new AppError('Student not found.', 404);
  }

  return student;
}

async function getStudentByUserId(userId) {
  const student = await Student.findOne({ userId })
    .populate('userId')
    .populate('departmentId');

  if (!student) {
    throw new AppError('Student profile not found.', 404);
  }

  return student;
}

async function createStudent(payload) {
  const hashedPassword = await bcrypt.hash(payload.password, 10);
  const department = await getDepartmentById(payload.departmentId);
  const matricNumber = await generateMatricNumber({
    departmentCode: department.code,
    admissionYear: payload.admissionYear,
  });
  let user = null;

  try {
    user = await User.create({
      username: matricNumber.toLowerCase(),
      password: hashedPassword,
      email: payload.email.toLowerCase(),
      role: 'student',
      fullName: payload.fullName,
    });

    const student = await Student.create({
      userId: user._id,
      matricNumber,
      program: payload.program,
      departmentId: department._id,
      faculty: department.faculty,
      level: payload.level,
      admissionYear: payload.admissionYear,
      phoneNumber: payload.phoneNumber,
      address: payload.address,
      dateOfBirth: payload.dateOfBirth,
      gender: payload.gender,
    });

    return Student.findById(student._id)
      .populate('userId')
      .populate('departmentId');
  } catch (error) {
    if (user?._id) {
      await User.findByIdAndDelete(user._id);
    }

    if (error.code === 11000) {
      throw new AppError('A student with that generated matric number or email already exists.', 409);
    }

    throw error;
  }
}

async function updateStudent(studentId, payload) {
  const student = await getStudentById(studentId);
  let department = null;

  if (payload.departmentId !== undefined) {
    department = await getDepartmentById(payload.departmentId);
  }

  if (payload.email || payload.fullName || typeof payload.isActive === 'boolean') {
    try {
      await User.findByIdAndUpdate(student.userId._id, {
        ...(payload.email ? { email: payload.email.toLowerCase() } : {}),
        ...(payload.fullName ? { fullName: payload.fullName } : {}),
        ...(typeof payload.isActive === 'boolean' ? { isActive: payload.isActive } : {}),
      });
    } catch (error) {
      if (error.code === 11000) {
        throw new AppError('A student with that updated value already exists.', 409);
      }

      throw error;
    }
  }

  Object.assign(student, {
    ...(payload.program !== undefined ? { program: payload.program } : {}),
    ...(department ? { departmentId: department._id, faculty: department.faculty } : {}),
    ...(payload.level !== undefined ? { level: payload.level } : {}),
    ...(payload.admissionYear !== undefined ? { admissionYear: payload.admissionYear } : {}),
    ...(payload.phoneNumber !== undefined ? { phoneNumber: payload.phoneNumber } : {}),
    ...(payload.address !== undefined ? { address: payload.address } : {}),
    ...(payload.dateOfBirth !== undefined ? { dateOfBirth: payload.dateOfBirth } : {}),
    ...(payload.gender !== undefined ? { gender: payload.gender } : {}),
  });

  try {
    await student.save();
  } catch (error) {
    if (error.code === 11000) {
      throw new AppError('A student with that updated value already exists.', 409);
    }

    throw error;
  }

  return getStudentById(studentId);
}

module.exports = {
  listStudents,
  getStudentById,
  getStudentByUserId,
  createStudent,
  updateStudent,
};
