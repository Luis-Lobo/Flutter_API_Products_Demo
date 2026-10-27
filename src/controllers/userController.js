const userService = require('../services/userService');

module.exports = {
    async listUsers(req, res) {
        try {
            const users = await userService.getAllUsers();
            res.json(users);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

   async getUser(req, res) {
        try {
            const idRequested = req.params.id;
            const userRequesting = req.user; 

            if (userRequesting.role !== 'admin' && String(userRequesting.id) !== String(idRequested)) {
                return res.status(403).json({ error: 'Access denied. You can see only your profile.' });
            }

            const user = await userService.getUserById(idRequested);
            res.json(user);
        } catch (error) {
            res.status(404).json({ error: error.message });
        }
    },

    async createUser(req, res) {
        try {
            const newUser = await userService.createUser(req.body);
            res.status(201).json(newUser);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    },

    async updateUser(req, res) {
        try {
            const result = await userService.updateUser(
                req.params.id,
                req.body,
            );
            res.json({
            success: true,
            message: result.message,
            data: result.user
        });
        } catch (error) {
            res.status(400).json({ 
            success: false,
            error: error.message 
        });
        }
    },

    async deleteUser(req, res) {
    try {
        const result = await userService.deleteUser(req.params.id);
        res.status(200).json({
            success: true,
            message: result.message
        });
    } catch (error) {
        res.status(400).json({ 
            success: false,
            error: error.message 
        });
    }
},
};
