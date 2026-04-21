const { connectToDatabase } = require('../config/database');
const Department = require('../models/Department');

const starterDepartments = [
  {
    code: 'TRM',
    name: 'Transport Management',
    faculty: 'School of Transport Management',
    description: 'Core transport planning, operations, and management studies.',
  },
  {
    code: 'LGM',
    name: 'Logistics Management',
    faculty: 'School of Logistics and Supply Systems',
    description: 'Logistics, warehousing, freight, and supply chain operations.',
  },
  {
    code: 'RTM',
    name: 'Road Transport Management',
    faculty: 'School of Road Transport Studies',
    description: 'Road transport systems, fleet operations, and traffic coordination.',
  },
  {
    code: 'RWM',
    name: 'Railway Management',
    faculty: 'School of Rail Transport Studies',
    description: 'Rail transport systems, operations, and railway service management.',
  },
  {
    code: 'MTM',
    name: 'Maritime Transport Management',
    faculty: 'School of Maritime and Inland Waterways Studies',
    description: 'Maritime logistics, port systems, and inland waterways transport.',
  },
  {
    code: 'ATM',
    name: 'Aviation Transport Management',
    faculty: 'School of Aviation Transport Studies',
    description: 'Airport operations, aviation logistics, and air transport systems.',
  },
  {
    code: 'ICT',
    name: 'Information and Communication Technology',
    faculty: 'School of Applied Technology',
    description: 'Institutional ICT, software systems, and digital operations support.',
  },
  {
    code: 'GST',
    name: 'General Studies',
    faculty: 'School of General and Foundational Studies',
    description: 'Cross-cutting foundational courses and general academic studies.',
  },
];

async function seedDepartments() {
  await connectToDatabase();

  for (const department of starterDepartments) {
    await Department.findOneAndUpdate(
      { code: department.code },
      department,
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      },
    );
  }

  console.log(`Seeded ${starterDepartments.length} departments.`);
}

seedDepartments()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
