const AppError = require('./AppError');

class ValidationError extends AppError {
  constructor(message, options) {
    super(message, 400, options);
  }
}

module.exports = ValidationError;
