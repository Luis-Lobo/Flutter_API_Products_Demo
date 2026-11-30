
const User = require('../models/User');
const bcrypt = require('bcrypt');
const AppError = require('../errors/AppError');

class UserService {
    async getAllUsers() {
        return User.findAll();
    }

    async findUser(filter) {
        return User.findUser(filter);
    };

    async getUserById(id) {
        const user = await User.findById(id);
        if (!user) {
            throw new AppError('User not found.', 404);
        }
        return user;
    }

    async getUserByEmail({ email }) {
        const user = await User.findByEmail(email);
        if (!user) {
           throw new AppError('User not found.', 404);
        }
        return user;
    }

    async getPasswordHash(password) {
        const salt = bcrypt.genSaltSync(10);
        return bcrypt.hashSync(String(password), salt);
    }

    async createUser(userData) {
        if (!userData.name) {
            throw new AppError('Name is a mandatory attribute.', 400);
        }
        if (!userData.email) {
            throw new AppError('Email is a mandatory attribute.', 400);
        }
        if (!userData.password) {
            throw new AppError('Password is a mandatory attribute.', 400);
        }

        const existingUser = await User.findByEmail(userData.email).catch(() => null);
        if (existingUser) {
           throw new AppError('There is already a user with that email.', 409);
        }

        const newUser = { ...userData };
        newUser.password = await this.getPasswordHash(userData.password);

        return User.create(newUser);
    }

    async updateUser(id, userData) {
        await this.getUserById(id);
        const updatedUser = await User.update(id, userData);
        return {
            message: 'User updated sucessfully',
            user: updatedUser
        };

    }

    async deleteUser(id) {
        await this.getUserById(id);
        await User.delete(id);
        return { message: 'User removed sucessfully' };
    }
}


module.exports = new UserService();
