const userService = require('../services/userService');
const AppError = require('../errors/AppError');

module.exports = {
  async listUsers(req, res, next) {
    try {
      const users = await userService.getAllUsers();
      res.json(users);
    } catch (error) {
      next(error);
    }
  },

  async getUser(req, res, next) {
    try {
      const idRequested = req.params.id;
      const userRequesting = req.user;

      if (userRequesting.role !== 'admin' && String(userRequesting.id) !== String(idRequested)) {
        throw new AppError('Access denied. You can only view your own profile.', 403);
      }

      const user = await userService.getUserById(idRequested);
      res.json(user);
    } catch (error) {
      next(error);
    }
  },

  async createUser(req, res, next) {
    try {
      const newUser = await userService.createUser(req.body);
      res.status(201).json(newUser);
    } catch (error) {
      next(error);
    }
  },

  async updateUser(req, res, next) {
    try {
      const result = await userService.updateUser(req.params.id, req.body);
      res.json({
        success: true,
        message: result.message,
        data: result.user,
      });
    } catch (error) {
      next(error);
    }
  },

  async deleteUser(req, res, next) {
    try {
      const result = await userService.deleteUser(req.params.id);
      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  },
};
