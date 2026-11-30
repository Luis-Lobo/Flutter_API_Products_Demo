require('dotenv').config();

const express = require('express');
const bodyParser = require('body-parser');
const consign = require('consign');
const validateIdParam = require('./middlewares/validateIdParam');
const notFoundHandler = require('./middlewares/notFoundHandler');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use((req, res, next) => {
  if (req.body === undefined) req.body = {};
  next();
});

app.param('id', validateIdParam);


consign({ cwd: 'src' })
  .include('./config/passport.js')
  .then('services')
  .then('controllers')
  .then('routes')
  .into(app);

app.get('/', (req, res) => {
  res.status(200).send();
});

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
