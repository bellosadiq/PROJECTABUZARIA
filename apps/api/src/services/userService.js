const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { AppError } = require('../utils/appError');

async function listUsers(query) {
  const filter = {};

  if (query.role) {
    filter.role = query.role;
  }

  if (query.excludeRole) {
    filter.role = {
      ...(filter.role ? { $eq: filter.role } : {}),
      $ne: query.excludeRole,
    };
  }

  if (query.search) {
    filter.$or = [
      { fullName: { $regex: query.search, $options: 'i' } },
      { username: { $regex: query.search, $options: 'i' } },
      { email: { $regex: query.search, $options: 'i' } },
    ];
  }

  return User.find(filter).sort({ fullName: 1 });
}

async function createUser(payload) {
  try {
    const user = await User.create({
      username: payload.username.toLowerCase(),
      password: await bcrypt.hash(payload.password, 10),
      email: payload.email.toLowerCase(),
      role: payload.role,
      fullName: payload.fullName,
      isActive: payload.isActive,
    });

    return user;
  } catch (error) {
    if (error.code === 11000) {
      throw new AppError('A user with that username or email already exists.', 409);
    }

    throw error;
  }
}

async function updateUser(userId, payload) {
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError('User not found.', 404);
  }

  Object.assign(user, {
    ...(payload.username ? { username: payload.username.toLowerCase() } : {}),
    ...(payload.email ? { email: payload.email.toLowerCase() } : {}),
    ...(payload.fullName ? { fullName: payload.fullName } : {}),
    ...(payload.role ? { role: payload.role } : {}),
    ...(payload.isActive !== undefined ? { isActive: payload.isActive } : {}),
  });

  if (payload.password) {
    user.password = await bcrypt.hash(payload.password, 10);
  }

  try {
    await user.save();
  } catch (error) {
    if (error.code === 11000) {
      throw new AppError('A user with that username or email already exists.', 409);
    }

    throw error;
  }

  return user;
}

module.exports = { listUsers, createUser, updateUser };
