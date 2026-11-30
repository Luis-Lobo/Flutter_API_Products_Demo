const { STATUS_CODES } = require('http');
const { v4: uuidv4 } = require('uuid');
const AppError = require('../errors/AppError');
const mapDatabaseError = require('../errors/databaseErrorMapper');

const PROBLEM_CONTENT_TYPE = 'application/problem+json';
const RESERVED_MEMBERS = ['type', 'title', 'status', 'detail', 'instance'];

function isValidHttpErrorStatus(value) {
  return Number.isInteger(value) && value >= 400 && value <= 599;
}

function resolve(err) {
  if (err instanceof AppError) {
    const status = isValidHttpErrorStatus(err.statusCode) ? err.statusCode : 500;
    return { status, detail: err.message, exposed: status < 500 };
  }

  const dbError = mapDatabaseError(err);
  if (dbError) return { ...dbError, exposed: true };

  const status = Number(err && (err.statusCode || err.status));
  if (isValidHttpErrorStatus(status) && status < 500) {
    if (err.type === 'entity.parse.failed') {
      return { status, detail: 'Malformed JSON in request body.', exposed: true };
    }
    return { status, detail: err.expose ? err.message : STATUS_CODES[status], exposed: true };
  }

  return { status: 500, detail: 'An unexpected error occurred.', exposed: false };
}

module.exports = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  const { status, detail, exposed } = resolve(err);
  const isAppError = err instanceof AppError;

  const problem = {
    type: (isAppError && err.type) || 'about:blank',
    title: (isAppError && err.title) || STATUS_CODES[status] || 'Error',
    status,
    detail,
    instance: req.originalUrl,
  };

  if (isAppError && err.extensions) {
    Object.entries(err.extensions).forEach(([key, value]) => {
      if (!RESERVED_MEMBERS.includes(key)) problem[key] = value;
    });
  }

  if (!exposed) {
    problem.traceId = uuidv4();
    console.error(`[ERROR ${problem.traceId}] ${req.method} ${req.originalUrl}`, err);
  }

  if (status === 401) res.set('WWW-Authenticate', 'Bearer');

  return res
    .status(status)
    .type(PROBLEM_CONTENT_TYPE)
    .send(JSON.stringify(problem));
};
