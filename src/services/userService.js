
const User = require('../models/User');

class UserService {
    async getAllUsers() {
        return User.findAll();
    }

    async getUserById(id) {
        const user = await User.findById(id);
        if (!user) {
            throw new Error('User not found');
        }
        return user;
    }

    async createUser(userData) {
        if (!userData.name) {
            throw new Error('Name are required');
        }
        return User.create(userData);
    }

    async updateUser(id, userData) {
        await this.getUserById(id);
        return User.update(id, userData);
    }

    async deleteUser(id) {
        await this.getUserById(id);
        return User.delete(id);
    }
}


module.exports = new UserService();
