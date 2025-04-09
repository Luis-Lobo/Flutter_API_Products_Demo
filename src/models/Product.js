const db = require('../config/database');

module.exports = {
  async findAll() {
    return db('products').select('*');
  },

  async findById(id) {
    return db('products').where({ id }).first();
  },

  async create(productData) {
    return db('products')
      .insert(productData)
      .returning('*')
      .then((rows) => rows[0]);
  },

  async update(id, productData) {
    productData.updated_at = db.fn.now();
    return db('products')
      .where({ id })
      .update(productData)
      .returning('*')
      .then((rows) => rows[0]);
  },

  async delete(id) {
    return db('products').where({ id }).del();
  },
};
