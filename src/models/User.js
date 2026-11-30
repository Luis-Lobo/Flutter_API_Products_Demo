const db = require('../config/database');

module.exports = {
  async findAll() {
    try {
      return await db('users').select(['id', 'name', 'email', 'created_at', 'updated_at']);
    } catch (error) {
      throw new Error(`Error finding users: ${error.message}`, { cause: error });
    }
  },

  async findById(id) {
    try {
      return await db('users')
        .where({ id })
        .select(['id', 'name', 'email', 'created_at', 'updated_at'])
        .first();
    } catch (error) {
      throw new Error(`Error finding user by ID: ${error.message}`, { cause: error });
    }
  },

  async findByEmail(email) {
    try {
      return await db('users').where({ email }).first();
    } catch (error) {
      throw new Error(`Error finding user by email: ${error.message}`, { cause: error });
    }
  },

  async findUser(filter = {}) {
    try {
      return await db('users').where(filter).first();
    } catch (error) {
      throw new Error(`Error finding user: ${error.message}`, { cause: error });
    }
  },

  async create(userData) {
    try {
      const [user] = await db('users')
        .insert(userData)
        .returning(['id', 'name', 'email', 'created_at', 'updated_at']);
      return user;
    } catch (error) {
      console.error("Database error:", error);
      throw new Error(`Error creating user: ${error.message}`, { cause: error });
    }
  },

  async update(id, userData) {
    try {
      userData.updated_at = db.fn.now();
      const [user] = await db('users')
        .where({ id })
        .update(userData)
        .returning(['id', 'name', 'email', 'created_at', 'updated_at']);
      return user;
    } catch (error) {
      throw new Error(`Error updating user: ${error.message}`, { cause: error });
    }
  },

  async delete(id) {
    try {
      return await db('users').where({ id }).del();
    } catch (error) {
      throw new Error(`Error deleting user: ${error.message}`, { cause: error });
    }
  },
};