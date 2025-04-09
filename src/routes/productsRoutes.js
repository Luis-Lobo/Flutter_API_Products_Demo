const productController = require('../controllers/productController');

module.exports = (app) => {

  if (!productController) {
    throw new Error('ProductController não foi carregado pelo Consign!');
  } 

  app.route('/apiDemo/products')
    .get(productController.listProducts)
    .post(productController.createProduct);

  app.route('/apiDemo/products/:id')
    .get(productController.getProduct)
    .put(productController.updateProduct)
    .delete(productController.deleteProduct);
};