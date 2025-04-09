module.exports = (app) => {
    const testController = app.controllers.testController;
    
    app.get('/apiDemo/test-db', testController.testConnection);
  };