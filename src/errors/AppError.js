class AppError extends Error {
  constructor(message, statusCode = 400, { title, type, extensions } = {}) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.title = title || null;
    this.type = type || null;
    this.extensions = extensions || null;
  }
}

module.exports = AppError;
