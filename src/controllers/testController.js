const db = require('../config/database');

module.exports = {
  async testConnection(req, res) {
    try {
      const result = await db.raw('SELECT 1+1 AS result');
      res.json({ 
        success: true, 
        message: 'Database connection successful',
        data: result.rows 
      });
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        message: 'Database connection failed',
        error: error.message 
      });
    }
  },
};