const bcrypt = require('bcryptjs');
const { connectToDatabase } = require('../config/database');
const { env } = require('../config/env');
const User = require('../models/User');

async function seedAdmin() {
  await connectToDatabase();

  const hashedPassword = await bcrypt.hash(env.DEFAULT_ADMIN_PASSWORD, 10);

  const admin = await User.findOneAndUpdate(
    { username: env.DEFAULT_ADMIN_USERNAME.toLowerCase() },
    {
      username: env.DEFAULT_ADMIN_USERNAME.toLowerCase(),
      email: env.DEFAULT_ADMIN_EMAIL.toLowerCase(),
      fullName: env.DEFAULT_ADMIN_FULL_NAME,
      role: 'admin',
      isActive: true,
      password: hashedPassword,
    },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    },
  );

  console.log(`Seeded admin user: ${admin.username}`);
}

seedAdmin()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

