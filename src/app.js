require('dotenv').config();

const requiredEnv = [
  'JWT_ACCESS_SECRET',
  'JWT_REFRESH_SECRET',
  'ACCESS_TOKEN_EXPIRES_IN',
  'REFRESH_TOKEN_EXPIRES_IN_DAYS',
];
const missingEnv = requiredEnv.filter((name) => !process.env[name]);
if (missingEnv.length) {
  throw new Error(
    `Missing environment variables: ${missingEnv.join(', ')}. Copy .env.example to .env and fill in the values.`,
  );
}

const express = require('express');
const bodyParser = require('body-parser');
const consign = require('consign');
const validateIdParam = require('./middlewares/validateIdParam');
const notFoundHandler = require('./middlewares/notFoundHandler');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.use(bodyParser.json({ limit: '5mb' }));
app.use(bodyParser.urlencoded({limit: '5mb', extended: true }));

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
