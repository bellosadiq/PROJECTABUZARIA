const bcrypt = require('bcryptjs');
const Student = require('../models/Student');
const User = require('../models/User');
const { AppError } = require('../utils/appError');
const { signAccessToken } = require('../utils/jwt');
const { serializeUser } = require('../utils/userSerializer');

/**
 * Resolve a user from the login identifier without requiring the caller to
 * specify a role upfront.
 *
 * Detection rules:
 *   - Identifiers that contain a "/" are treated as student matric numbers
 *     (e.g. NITT/CSC/2024/0001).
 *   - Everything else is treated as a staff username.
 */
async function resolveUserForLogin(identifier) {
  const isMatricNumber = identifier.includes('/');

  if (isMatricNumber) {
    const student = await Student.findOne({
      matricNumber: identifier.toUpperCase().trim(),
    });

    if (!student) {
      return null;
    }

    return User.findById(student.userId);
  }

  return User.findOne({ username: identifier.toLowerCase().trim() });
}

async function login({ identifier, password }) {
  const user = await resolveUserForLogin(identifier);

  if (!user || !user.isActive) {
    throw new AppError('Invalid credentials. Please check your ID and password.', 401);
  }

  const passwordMatches = await bcrypt.compare(password, user.password);

  if (!passwordMatches) {
    throw new AppError('Invalid credentials. Please check your ID and password.', 401);
  }

  user.lastLogin = new Date();
  await user.save();

  return {
    token: signAccessToken(user),
    user: serializeUser(user),
  };
}

module.exports = { login };
