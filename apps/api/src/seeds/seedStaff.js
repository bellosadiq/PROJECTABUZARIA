const bcrypt = require('bcryptjs');
const { connectToDatabase } = require('../config/database');
const User = require('../models/User');

const staffSeeds = [
  {
    username: 'registry.office',
    email: 'registry.office@nitt.edu.ng',
    fullName: 'Registry Office',
    role: 'registry',
    password: 'Registry123!',
  },
  {
    username: 'hod.transport',
    email: 'hod.transport@nitt.edu.ng',
    fullName: 'Head of Transport Department',
    role: 'hod',
    password: 'HodOffice123!',
  },
];

async function seedStaff() {
  await connectToDatabase();

  for (const staff of staffSeeds) {
    const hashedPassword = await bcrypt.hash(staff.password, 10);

    await User.findOneAndUpdate(
      { username: staff.username.toLowerCase() },
      {
        username: staff.username.toLowerCase(),
        email: staff.email.toLowerCase(),
        fullName: staff.fullName,
        role: staff.role,
        isActive: true,
        password: hashedPassword,
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      },
    );
  }

  console.log(`Seeded ${staffSeeds.length} staff accounts.`);
}

seedStaff()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
