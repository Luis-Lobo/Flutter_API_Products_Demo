const checkRole = require('../middlewares/checkRole');

module.exports = (app) => {
    const userController = app.controllers.userController;

    app.post('/apiDemo/auth/signup', userController.createUser);

    app.route('/apiDemo/users')
        .all(app.config.passport.authenticate())
        .get(checkRole(['admin']), userController.listUsers)
        .post(checkRole(['admin']), userController.createUser);

    app.route('/apiDemo/user/:id')
        .all(app.config.passport.authenticate())
        .get(userController.getUser)
        .put(userController.updateUser)
        .delete(checkRole(['admin']), userController.deleteUser);
};