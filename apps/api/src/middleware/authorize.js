const { AppError } = require('../utils/appError');

function authorize(...allowedRoles) {
  return function roleGuard(req, _res, next) {
    if (!req.user) {
      next(new AppError('Unauthorized.', 401));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(new AppError('Forbidden.', 403));
      return;
    }

    next();
  };
}

module.exports = { authorize };

