const express = require('express');
const bodyParser = require('body-parser');
const consign = require('consign');

const app = express();

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

consign({ cwd: 'src' })
  .include('middlewares')
  .then('services')
  .then('controllers')
  .then('routes')
  .into(app);

module.exports = app;