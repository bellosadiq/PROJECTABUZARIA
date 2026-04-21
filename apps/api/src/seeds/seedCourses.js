const { connectToDatabase } = require('../config/database');
const Course = require('../models/Course');
const Department = require('../models/Department');

const starterCourses = [
  {
    courseCode: 'GST101',
    courseTitle: 'Use of English and Communication Skills',
    creditUnit: 2,
    departmentCode: 'GST',
    level: 100,
    semester: 1,
  },
  {
    courseCode: 'GST102',
    courseTitle: 'Nigerian Peoples and Transport Environment',
    creditUnit: 2,
    departmentCode: 'GST',
    level: 100,
    semester: 2,
  },
  {
    courseCode: 'ICT101',
    courseTitle: 'Computer Fundamentals for Transport Systems',
    creditUnit: 3,
    departmentCode: 'ICT',
    level: 100,
    semester: 1,
  },
  {
    courseCode: 'ICT102',
    courseTitle: 'Data Management and Office Productivity',
    creditUnit: 2,
    departmentCode: 'ICT',
    level: 100,
    semester: 2,
  },
  {
    courseCode: 'TRM101',
    courseTitle: 'Introduction to Transport Management',
    creditUnit: 3,
    departmentCode: 'TRM',
    level: 100,
    semester: 1,
  },
  {
    courseCode: 'TRM102',
    courseTitle: 'Principles of Passenger Transport Services',
    creditUnit: 2,
    departmentCode: 'TRM',
    level: 100,
    semester: 2,
  },
  {
    courseCode: 'LGM201',
    courseTitle: 'Fundamentals of Logistics Operations',
    creditUnit: 3,
    departmentCode: 'LGM',
    level: 200,
    semester: 1,
  },
  {
    courseCode: 'LGM202',
    courseTitle: 'Warehouse and Inventory Control',
    creditUnit: 2,
    departmentCode: 'LGM',
    level: 200,
    semester: 2,
  },
  {
    courseCode: 'RTM201',
    courseTitle: 'Road Traffic Systems and Control',
    creditUnit: 3,
    departmentCode: 'RTM',
    level: 200,
    semester: 1,
  },
  {
    courseCode: 'RTM202',
    courseTitle: 'Fleet Operations and Safety Management',
    creditUnit: 3,
    departmentCode: 'RTM',
    level: 200,
    semester: 2,
  },
  {
    courseCode: 'RWM201',
    courseTitle: 'Introduction to Railway Operations',
    creditUnit: 3,
    departmentCode: 'RWM',
    level: 200,
    semester: 1,
  },
  {
    courseCode: 'RWM202',
    courseTitle: 'Railway Signalling and Service Planning',
    creditUnit: 2,
    departmentCode: 'RWM',
    level: 200,
    semester: 2,
  },
  {
    courseCode: 'MTM301',
    courseTitle: 'Port and Terminal Management',
    creditUnit: 3,
    departmentCode: 'MTM',
    level: 300,
    semester: 1,
  },
  {
    courseCode: 'MTM302',
    courseTitle: 'Maritime Logistics and Documentation',
    creditUnit: 2,
    departmentCode: 'MTM',
    level: 300,
    semester: 2,
  },
  {
    courseCode: 'ATM301',
    courseTitle: 'Airport Operations Management',
    creditUnit: 3,
    departmentCode: 'ATM',
    level: 300,
    semester: 1,
  },
  {
    courseCode: 'ATM302',
    courseTitle: 'Air Transport Safety and Scheduling',
    creditUnit: 2,
    departmentCode: 'ATM',
    level: 300,
    semester: 2,
  },
];

async function seedCourses() {
  await connectToDatabase();

  const departments = await Department.find({
    code: { $in: [...new Set(starterCourses.map((course) => course.departmentCode))] },
  }).lean();

  const departmentMap = new Map(departments.map((department) => [department.code, department]));

  const missingDepartments = starterCourses
    .map((course) => course.departmentCode)
    .filter((code) => !departmentMap.has(code));

  if (missingDepartments.length > 0) {
    throw new Error(
      `Missing departments for course seed: ${[...new Set(missingDepartments)].join(', ')}`,
    );
  }

  for (const course of starterCourses) {
    const department = departmentMap.get(course.departmentCode);

    await Course.findOneAndUpdate(
      { courseCode: course.courseCode },
      {
        courseCode: course.courseCode,
        courseTitle: course.courseTitle,
        creditUnit: course.creditUnit,
        departmentId: department._id,
        level: course.level,
        semester: course.semester,
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      },
    );
  }

  console.log(`Seeded ${starterCourses.length} courses.`);
}

seedCourses()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
