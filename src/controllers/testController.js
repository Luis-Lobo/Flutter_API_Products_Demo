const db = require('../config/database');
const AppError = require('../errors/AppError');

module.exports = {
  async testConnection(req, res, next) {
    try {
      const result = await db.raw('SELECT 1+1 AS result');
      res.json({
        success: true,
        message: 'Database connection successful',
        data: result.rows,
      });
    } catch (error) {
      const appError = new AppError('Database connection failed.', 503);
      appError.cause = error;
      console.error('[test-db] Database connection failed:', error);
      next(appError);
    }
  },
};
