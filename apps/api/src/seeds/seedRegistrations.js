const { connectToDatabase } = require('../config/database');
const Course = require('../models/Course');
const Registration = require('../models/Registration');
const Student = require('../models/Student');
const User = require('../models/User');
const { getSystemConfig } = require('../services/systemConfigService');

const registrationSeeds = [
  {
    studentEmail: 'aisha.garba@student.nitt.edu.ng',
    semester: 1,
    courseCodes: ['GST101', 'TRM101'],
  },
  {
    studentEmail: 'samuel.danjuma@student.nitt.edu.ng',
    semester: 1,
    courseCodes: ['GST101', 'ICT101'],
  },
  {
    studentEmail: 'zainab.aliyu@student.nitt.edu.ng',
    semester: 1,
    courseCodes: ['LGM201'],
  },
  {
    studentEmail: 'ibrahim.musa@student.nitt.edu.ng',
    semester: 1,
    courseCodes: ['RTM201'],
  },
  {
    studentEmail: 'grace.eze@student.nitt.edu.ng',
    semester: 1,
    courseCodes: ['RWM201'],
  },
  {
    studentEmail: 'david.nwosu@student.nitt.edu.ng',
    semester: 1,
    courseCodes: ['MTM301'],
  },
  {
    studentEmail: 'maryam.sani@student.nitt.edu.ng',
    semester: 1,
    courseCodes: ['ATM301'],
  },
];

async function buildStudentMap() {
  const users = await User.find({
    email: { $in: registrationSeeds.map((registration) => registration.studentEmail.toLowerCase()) },
  }).lean();

  const userIdToEmailMap = new Map(users.map((user) => [user._id.toString(), user.email]));
  const students = await Student.find({
    userId: { $in: users.map((user) => user._id) },
  }).lean();

  return new Map(
    students.map((student) => {
      const email = userIdToEmailMap.get(student.userId.toString());
      return [email, student];
    }),
  );
}

async function seedRegistrations() {
  await connectToDatabase();

  const config = await getSystemConfig();
  const studentMap = await buildStudentMap();
  const courseCodes = [...new Set(registrationSeeds.flatMap((registration) => registration.courseCodes))];
  const courses = await Course.find({ courseCode: { $in: courseCodes } }).lean();
  const courseMap = new Map(courses.map((course) => [course.courseCode, course]));
  let registrationCount = 0;

  for (const registrationSeed of registrationSeeds) {
    const student = studentMap.get(registrationSeed.studentEmail.toLowerCase());

    if (!student) {
      throw new Error(`Missing student for registration seed: ${registrationSeed.studentEmail}`);
    }

    for (const courseCode of registrationSeed.courseCodes) {
      const course = courseMap.get(courseCode);

      if (!course) {
        throw new Error(`Missing course for registration seed: ${courseCode}`);
      }

      if (course.semester !== registrationSeed.semester) {
        throw new Error(
          `Course ${courseCode} is not available in semester ${registrationSeed.semester}.`,
        );
      }

      await Registration.findOneAndUpdate(
        {
          studentId: student._id,
          courseId: course._id,
          session: config.activeSession,
          semester: registrationSeed.semester,
        },
        {
          studentId: student._id,
          courseId: course._id,
          session: config.activeSession,
          semester: registrationSeed.semester,
          status: 'registered',
        },
        {
          upsert: true,
          new: true,
          setDefaultsOnInsert: true,
        },
      );

      registrationCount += 1;
    }
  }

  console.log(
    `Seeded ${registrationCount} registrations for active session ${config.activeSession}.`,
  );
}

seedRegistrations()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
