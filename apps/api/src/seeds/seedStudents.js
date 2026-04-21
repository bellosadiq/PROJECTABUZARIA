const bcrypt = require('bcryptjs');
const { connectToDatabase } = require('../config/database');
const Department = require('../models/Department');
const Student = require('../models/Student');
const User = require('../models/User');
const { createStudent } = require('../services/studentService');
const { generateMatricNumber } = require('../utils/matricNumber');

const defaultStudentPassword = 'Student123!';

const studentSeeds = [
  {
    email: 'aisha.garba@student.nitt.edu.ng',
    fullName: 'Aisha Garba',
    program: 'National Diploma',
    departmentCode: 'TRM',
    level: 100,
    admissionYear: 2026,
    phoneNumber: '08031234567',
    address: 'Samaru, Zaria',
    dateOfBirth: new Date('2007-03-14'),
    gender: 'Female',
  },
  {
    email: 'samuel.danjuma@student.nitt.edu.ng',
    fullName: 'Samuel Danjuma',
    program: 'National Diploma',
    departmentCode: 'ICT',
    level: 100,
    admissionYear: 2026,
    phoneNumber: '08032345678',
    address: 'Tudun Wada, Kaduna',
    dateOfBirth: new Date('2006-11-09'),
    gender: 'Male',
  },
  {
    email: 'zainab.aliyu@student.nitt.edu.ng',
    fullName: 'Zainab Aliyu',
    program: 'National Diploma',
    departmentCode: 'LGM',
    level: 200,
    admissionYear: 2025,
    phoneNumber: '08033456789',
    address: 'GRA, Zaria',
    dateOfBirth: new Date('2005-08-21'),
    gender: 'Female',
  },
  {
    email: 'ibrahim.musa@student.nitt.edu.ng',
    fullName: 'Ibrahim Musa',
    program: 'National Diploma',
    departmentCode: 'RTM',
    level: 200,
    admissionYear: 2025,
    phoneNumber: '08034567890',
    address: 'Ungwan Rimi, Kaduna',
    dateOfBirth: new Date('2004-12-02'),
    gender: 'Male',
  },
  {
    email: 'grace.eze@student.nitt.edu.ng',
    fullName: 'Grace Eze',
    program: 'National Diploma',
    departmentCode: 'RWM',
    level: 200,
    admissionYear: 2025,
    phoneNumber: '08035678901',
    address: 'Sabo, Zaria',
    dateOfBirth: new Date('2005-01-30'),
    gender: 'Female',
  },
  {
    email: 'david.nwosu@student.nitt.edu.ng',
    fullName: 'David Nwosu',
    program: 'Higher National Diploma',
    departmentCode: 'MTM',
    level: 300,
    admissionYear: 2024,
    phoneNumber: '08036789012',
    address: 'Barnawa, Kaduna',
    dateOfBirth: new Date('2003-06-17'),
    gender: 'Male',
  },
  {
    email: 'maryam.sani@student.nitt.edu.ng',
    fullName: 'Maryam Sani',
    program: 'Higher National Diploma',
    departmentCode: 'ATM',
    level: 300,
    admissionYear: 2024,
    phoneNumber: '08037890123',
    address: 'Sabon Gari, Zaria',
    dateOfBirth: new Date('2003-09-25'),
    gender: 'Female',
  },
];

async function getDepartmentMap() {
  const departments = await Department.find({
    code: { $in: [...new Set(studentSeeds.map((student) => student.departmentCode))] },
  }).lean();

  return new Map(departments.map((department) => [department.code, department]));
}

async function updateExistingStudentRecord({ user, student, seed, department, hashedPassword }) {
  await User.findByIdAndUpdate(user._id, {
    username: student.matricNumber.toLowerCase(),
    password: hashedPassword,
    email: seed.email.toLowerCase(),
    role: 'student',
    fullName: seed.fullName,
    isActive: true,
  });

  Object.assign(student, {
    program: seed.program,
    departmentId: department._id,
    faculty: department.faculty,
    level: seed.level,
    admissionYear: seed.admissionYear,
    phoneNumber: seed.phoneNumber,
    address: seed.address,
    dateOfBirth: seed.dateOfBirth,
    gender: seed.gender,
  });

  await student.save();
}

async function createStudentFromExistingUser({ user, seed, department, hashedPassword }) {
  const matricNumber = await generateMatricNumber({
    departmentCode: department.code,
    admissionYear: seed.admissionYear,
  });

  await User.findByIdAndUpdate(user._id, {
    username: matricNumber.toLowerCase(),
    password: hashedPassword,
    email: seed.email.toLowerCase(),
    role: 'student',
    fullName: seed.fullName,
    isActive: true,
  });

  await Student.create({
    userId: user._id,
    matricNumber,
    program: seed.program,
    departmentId: department._id,
    faculty: department.faculty,
    level: seed.level,
    admissionYear: seed.admissionYear,
    phoneNumber: seed.phoneNumber,
    address: seed.address,
    dateOfBirth: seed.dateOfBirth,
    gender: seed.gender,
  });
}

async function seedStudents() {
  await connectToDatabase();

  const departmentMap = await getDepartmentMap();
  const missingDepartments = studentSeeds
    .map((student) => student.departmentCode)
    .filter((code) => !departmentMap.has(code));

  if (missingDepartments.length > 0) {
    throw new Error(
      `Missing departments for student seed: ${[...new Set(missingDepartments)].join(', ')}`,
    );
  }

  const hashedPassword = await bcrypt.hash(defaultStudentPassword, 10);

  for (const studentSeed of studentSeeds) {
    const department = departmentMap.get(studentSeed.departmentCode);
    const user = await User.findOne({ email: studentSeed.email.toLowerCase() });

    if (!user) {
      await createStudent({
        password: defaultStudentPassword,
        email: studentSeed.email,
        fullName: studentSeed.fullName,
        program: studentSeed.program,
        departmentId: department._id.toString(),
        level: studentSeed.level,
        admissionYear: studentSeed.admissionYear,
        phoneNumber: studentSeed.phoneNumber,
        address: studentSeed.address,
        dateOfBirth: studentSeed.dateOfBirth,
        gender: studentSeed.gender,
      });
      continue;
    }

    if (user.role !== 'student') {
      throw new Error(
        `User ${studentSeed.email.toLowerCase()} already exists but is not a student account.`,
      );
    }

    const student = await Student.findOne({ userId: user._id });

    if (!student) {
      await createStudentFromExistingUser({
        user,
        seed: studentSeed,
        department,
        hashedPassword,
      });
      continue;
    }

    await updateExistingStudentRecord({
      user,
      student,
      seed: studentSeed,
      department,
      hashedPassword,
    });
  }

  console.log(`Seeded ${studentSeeds.length} students.`);
}

seedStudents()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
