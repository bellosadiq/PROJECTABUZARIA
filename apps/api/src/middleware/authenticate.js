const User = require('../models/User');
const { AppError } = require('../utils/appError');
const { verifyAccessToken } = require('../utils/jwt');

async function authenticate(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Authentication token is missing.', 401);
    }

    const token = authHeader.split(' ')[1];
    const payload = verifyAccessToken(token);
    const user = await User.findById(payload.sub);

    if (!user || !user.isActive) {
      throw new AppError('User account is not available.', 401);
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      next(new AppError('Authentication token is invalid or expired.', 401));
      return;
    }

    next(error);
  }
}

module.exports = { authenticate };

