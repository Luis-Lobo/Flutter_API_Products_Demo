module.exports = (app) => {
  app.route('/products')
    .get(app.routes.products.findAll)
    .post(app.routes.products.create);

  app.route('/users')
    .get(app.routes.users.findAll)
    .post(app.routes.users.create)
    .update(app.routes.users.update)
    .delete(app.routes.users.delete);
};
