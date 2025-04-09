const db = require('../config/database');

module.exports = {
  async findAll() {
    return db('users').select('*');
  },

  async findById(id) {
    return db('users').where({ id }).first();
  },

  async create(userData) {
    return db('users')
      .insert(userData)
      .returning('*')
      .then((rows) => rows[0]);
  },

  async update(id, userData) {
    userData.updated_at = db.fn.now();
    return db('users')
      .where({ id })
      .update(userData)
      .returning('*')
      .then((rows) => rows[0]);
  },

  async delete(id) {
    return db('users').where({ id }).del();
  },
};
