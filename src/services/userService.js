
const User = require('../models/User');
const bcrypt = require('bcrypt');
const ValidationError = require('../errors/ValidationError');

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
            throw new Error('User not found.');
        }
        return user;
    }

    async getUserByEmail({ email }) {
        const user = await User.findByEmail(email);
        if (!user) {
            throw new ValidationError('User not found');
        }
        return user;
    }

    async getPasswordHash(password) {
        const salt = bcrypt.genSaltSync(10);
        return bcrypt.hashSync(String(password), salt);
    }

    async createUser(userData) {
        if (!userData.name) {
            throw new Error('Name is a mandatory attribute.');
        }
        if (!userData.email) {
            throw new Error('Email is a mandatory attribute.');
        }
        if (!userData.password) {
            throw new Error('Password is a mandatory attribute.');
        }

        const existingUser = await User.findByEmail(userData.email).catch(() => null);
        if (existingUser) {
            throw new ValidationError('There is already a user with that email.');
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
