const userController = require('../controllers/userController');

module.exports = (app) => {

    if (!userController) {
        throw new Error('Usuários não foram carregados pelo Consign!');
    }

    app.route('/apiDemo/users')
        .get(userController.listUsers)
        .post(userController.createUser);

    app.route('/apiDemo/user/:id')
        .get(userController.getUser)
        .put(userController.updateUser)
        .delete(userController.deleteUser);
};