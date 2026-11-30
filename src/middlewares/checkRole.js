const AppError = require('../errors/AppError');

module.exports = (allowedRoles) => (req, res, next) => {
  if (!req.user || !req.user.role) {
    return next(new AppError('User not authenticated or invalid token.', 401));
  }

  if (!allowedRoles.includes(req.user.role)) {
    return next(new AppError('Access denied. Insufficient privilege level.', 403));
  }

  return next();
};
