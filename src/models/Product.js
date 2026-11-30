const db = require('../config/database');

module.exports = {
  async findAll() {
    try {
      return await db('products').select('*');
    } catch (error) {
      throw new Error(`Error finding products: ${error.message}`, { cause: error });
    }
  },

  async findById(id) {
    try {
      return await db('products').where({ id }).first();
    } catch (error) {
      throw new Error(`Error finding product by ID: ${error.message}`, { cause: error });
    }
  },

  async create(productData) {
    try {
      const [product] = await db('products')
        .insert(productData)
        .returning('*');
      return product;
    } catch (error) {
      throw new Error(`Error creating product: ${error.message}`, { cause: error });
    }
  },

  async update(id, productData) {
    try {
      productData.updated_at = db.fn.now();
      const [product] = await db('products')
        .where({ id })
        .update(productData)
        .returning('*');
      return product;
    } catch (error) {
      throw new Error(`Error updating product: ${error.message}`, { cause: error });
    }
  },

  async delete(id) {
    try {
      return await db('products').where({ id }).del();
    } catch (error) {
      throw new Error(`Error deleting product: ${error.message}`, { cause: error });
    }
  },
};
