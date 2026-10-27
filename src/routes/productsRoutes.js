const checkRole = require('../middlewares/checkRole');

module.exports = (app) => {
  const productController = app.controllers.productController;

  app.route('/apiDemo/products')
    .all(app.config.passport.authenticate())
    .get(productController.listProducts)
    .post(checkRole(['admin', 'manager']), productController.createProduct);

  app.route('/apiDemo/products/:id')
    .all(app.config.passport.authenticate())
    .get(productController.getProduct)
    .put(checkRole(['admin', 'manager']), productController.updateProduct)
    .delete(checkRole(['admin']), productController.deleteProduct);
};