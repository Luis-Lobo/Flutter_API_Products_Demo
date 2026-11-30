
const PG_ERRORS = {
  23505: { status: 409, detail: () => 'A resource with the same unique value already exists.' },
  23503: { status: 409, detail: () => 'The operation violates a relationship with another resource.' },
  23502: {
    status: 400,
    detail: (e) => (e.column ? `Field "${e.column}" is required.` : 'A required field is missing.'),
  },
  '22P02': { status: 400, detail: () => 'One or more fields have an invalid format.' },
  22003: { status: 400, detail: () => 'A numeric value is out of range.' },
  22001: { status: 400, detail: () => 'A text value exceeds the maximum length.' },
  '22007': { status: 400, detail: () => 'Invalid date/time value.' },
  '22008': { status: 400, detail: () => 'Date/time value out of range.' },
  42703: { status: 400, detail: () => 'The request contains an unknown field.' },
};

const CONNECTION_ERRORS = ['ECONNREFUSED', 'ECONNRESET', 'ETIMEDOUT', 'ENOTFOUND', '57P01', '57P03'];

function findCode(err) {
  let current = err;
  for (let depth = 0; current && depth < 5; depth += 1) {
    if (current.code) return current;
    current = current.cause;
  }
  return null;
}

module.exports = function mapDatabaseError(err) {
  const source = findCode(err);
  if (!source) return null;

  const known = PG_ERRORS[source.code];
  if (known) return { status: known.status, detail: known.detail(source) };

  if (CONNECTION_ERRORS.includes(source.code)) {
    return { status: 503, detail: 'Service temporarily unavailable. Please try again later.' };
  }
  return null;
};
