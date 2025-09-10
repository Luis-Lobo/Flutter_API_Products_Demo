module.exports = (app) => {
  app.route('/auth/signin').post(app.routes.auth.signin);
  app.route('/auth/signup').post(app.routes.userController.createUser);

  app.route('/products')
    .all(app.config.passport.authenticate())
    .get(app.routes.productController.listProducts)
    .post(app.routes.productController.createProduct);

  app.route('/users')
    .all(app.config.passport.authenticate())
    .get(app.routes.userController.listUsers)
    .post(app.routes.userController.createUser)
    .put(app.routes.userController.updateUser)
    .delete(app.routes.userController.deleteUser);
};