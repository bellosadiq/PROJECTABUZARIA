const { connectToDatabase } = require('../config/database');
require('../models/Course');
require('../models/Student');
const Registration = require('../models/Registration');
const Result = require('../models/Result');
const User = require('../models/User');
const { computeGrade, computeTotalScore } = require('../utils/grading');

const resultSeeds = [
  {
    studentEmail: 'aisha.garba@student.nitt.edu.ng',
    courseCode: 'GST101',
    caScore: 24,
    examScore: 58,
    status: 'approved',
    approvedByUsername: 'admin',
  },
  {
    studentEmail: 'aisha.garba@student.nitt.edu.ng',
    courseCode: 'TRM101',
    caScore: 21,
    examScore: 60,
    status: 'approved',
    approvedByUsername: 'admin',
  },
  {
    studentEmail: 'samuel.danjuma@student.nitt.edu.ng',
    courseCode: 'GST101',
    caScore: 22,
    examScore: 50,
    status: 'approved',
    approvedByUsername: 'admin',
  },
  {
    studentEmail: 'samuel.danjuma@student.nitt.edu.ng',
    courseCode: 'ICT101',
    caScore: 20,
    examScore: 54,
    status: 'submitted',
  },
  {
    studentEmail: 'zainab.aliyu@student.nitt.edu.ng',
    courseCode: 'LGM201',
    caScore: 24,
    examScore: 49,
    status: 'verified',
    verifiedByUsername: 'admin',
  },
  {
    studentEmail: 'ibrahim.musa@student.nitt.edu.ng',
    courseCode: 'RTM201',
    caScore: 18,
    examScore: 45,
    status: 'submitted',
  },
  {
    studentEmail: 'grace.eze@student.nitt.edu.ng',
    courseCode: 'RWM201',
    caScore: 19,
    examScore: 48,
    status: 'approved',
    approvedByUsername: 'admin',
  },
  {
    studentEmail: 'david.nwosu@student.nitt.edu.ng',
    courseCode: 'MTM301',
    caScore: 25,
    examScore: 50,
    status: 'verified',
    verifiedByUsername: 'admin',
  },
  {
    studentEmail: 'maryam.sani@student.nitt.edu.ng',
    courseCode: 'ATM301',
    caScore: 26,
    examScore: 56,
    status: 'approved',
    approvedByUsername: 'admin',
  },
];

async function seedResults() {
  await connectToDatabase();

  const admin = await User.findOne({ username: 'admin' });

  if (!admin) {
    throw new Error('Admin user must exist before seeding results.');
  }

  const registrations = await Registration.find({
    status: 'registered',
  })
    .populate({
      path: 'studentId',
      populate: { path: 'userId' },
    })
    .populate({
      path: 'courseId',
      populate: { path: 'lecturerId' },
    });

  for (const resultSeed of resultSeeds) {
    const registration = registrations.find(
      (entry) =>
        entry.courseId?.courseCode === resultSeed.courseCode &&
        entry.studentId?.userId?.email === resultSeed.studentEmail.toLowerCase(),
    );

    if (!registration) {
      throw new Error(
        `Missing registration for ${resultSeed.studentEmail} in ${resultSeed.courseCode}.`,
      );
    }

    const totalScore = computeTotalScore(resultSeed.caScore, resultSeed.examScore);
    const grade = computeGrade(totalScore);
    const verifiedBy =
      resultSeed.status === 'verified' || resultSeed.status === 'approved' ? admin._id : null;
    const approvedBy = resultSeed.status === 'approved' ? admin._id : null;

    await Result.findOneAndUpdate(
      { registrationId: registration._id },
      {
        registrationId: registration._id,
        studentId: registration.studentId._id,
        courseId: registration.courseId._id,
        lecturerId: registration.courseId.lecturerId?._id || admin._id,
        session: registration.session,
        semester: registration.semester,
        caScore: resultSeed.caScore,
        examScore: resultSeed.examScore,
        totalScore,
        grade: grade.grade,
        gradePoint: grade.gradePoint,
        remark: grade.remark,
        status: resultSeed.status,
        submittedAt: new Date(),
        verifiedAt: verifiedBy ? new Date() : null,
        approvedAt: approvedBy ? new Date() : null,
        verifiedBy,
        approvedBy,
        rejectedAt: null,
        rejectedBy: null,
        rejectionNote: null,
        updatedBy: approvedBy || verifiedBy || registration.courseId.lecturerId?._id || admin._id,
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      },
    );
  }

  console.log(`Seeded ${resultSeeds.length} results.`);
}

seedResults()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
