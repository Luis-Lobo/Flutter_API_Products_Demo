const AppError = require('../errors/AppError');

const MAX_INT4 = 2147483647;

module.exports = (req, res, next, id) => {
  if (!/^\d+$/.test(id) || Number(id) < 1 || Number(id) > MAX_INT4) {
    return next(new AppError('The "id" parameter must be a positive integer.', 400));
  }
  return next();
};
