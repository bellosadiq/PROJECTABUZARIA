const bcrypt = require('bcryptjs');
const { connectToDatabase } = require('../config/database');
const Course = require('../models/Course');
const User = require('../models/User');

const defaultLecturerPassword = 'Lecturer123!';

const lecturerSeeds = [
  {
    username: 'fatima.bello',
    email: 'fatima.bello@nitt.edu.ng',
    fullName: 'Mrs Fatima Bello',
    assignedCourseCodes: ['GST101', 'GST102'],
  },
  {
    username: 'ifeanyi.okafor',
    email: 'ifeanyi.okafor@nitt.edu.ng',
    fullName: 'Engr Ifeanyi Okafor',
    assignedCourseCodes: ['ICT101', 'ICT102'],
  },
  {
    username: 'musa.suleiman',
    email: 'musa.suleiman@nitt.edu.ng',
    fullName: 'Dr Musa Suleiman',
    assignedCourseCodes: ['TRM101', 'TRM102'],
  },
  {
    username: 'amina.yusuf',
    email: 'amina.yusuf@nitt.edu.ng',
    fullName: 'Mrs Amina Yusuf',
    assignedCourseCodes: ['LGM201', 'LGM202'],
  },
  {
    username: 'chinedu.obi',
    email: 'chinedu.obi@nitt.edu.ng',
    fullName: 'Dr Chinedu Obi',
    assignedCourseCodes: ['RTM201', 'RTM202'],
  },
  {
    username: 'hauwa.usman',
    email: 'hauwa.usman@nitt.edu.ng',
    fullName: 'Mrs Hauwa Usman',
    assignedCourseCodes: ['RWM201', 'RWM202'],
  },
  {
    username: 'tunde.akinyemi',
    email: 'tunde.akinyemi@nitt.edu.ng',
    fullName: 'Capt Tunde Akinyemi',
    assignedCourseCodes: ['MTM301', 'MTM302'],
  },
  {
    username: 'ngozi.eze',
    email: 'ngozi.eze@nitt.edu.ng',
    fullName: 'Mrs Ngozi Eze',
    assignedCourseCodes: ['ATM301', 'ATM302'],
  },
];

async function seedLecturers() {
  await connectToDatabase();

  const hashedPassword = await bcrypt.hash(defaultLecturerPassword, 10);
  let assignedCourseCount = 0;

  for (const lecturerSeed of lecturerSeeds) {
    const lecturer = await User.findOneAndUpdate(
      { username: lecturerSeed.username.toLowerCase() },
      {
        username: lecturerSeed.username.toLowerCase(),
        email: lecturerSeed.email.toLowerCase(),
        fullName: lecturerSeed.fullName,
        role: 'lecturer',
        isActive: true,
        password: hashedPassword,
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      },
    );

    const courses = await Course.find({
      courseCode: { $in: lecturerSeed.assignedCourseCodes },
    });

    if (courses.length !== lecturerSeed.assignedCourseCodes.length) {
      const foundCodes = new Set(courses.map((course) => course.courseCode));
      const missingCodes = lecturerSeed.assignedCourseCodes.filter((code) => !foundCodes.has(code));
      throw new Error(
        `Missing courses for lecturer ${lecturerSeed.username}: ${missingCodes.join(', ')}`,
      );
    }

    await Course.updateMany(
      { _id: { $in: courses.map((course) => course._id) } },
      { lecturerId: lecturer._id },
    );

    assignedCourseCount += courses.length;
  }

  console.log(
    `Seeded ${lecturerSeeds.length} lecturers and assigned ${assignedCourseCount} courses.`,
  );
}

seedLecturers()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
