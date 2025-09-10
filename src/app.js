const express = require('express');
const bodyParser = require('body-parser');
const consign = require('consign');
const knex = require('knex');
const { v4: uuidv4 } = require('uuid');

const knexfile = require('../knexfile');

const app = express();

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));


consign({ cwd: 'src' })
  .include('middlewares')
  .then('services')
  .then('controllers')
  .then('routes')
  .then('./config/passport.js')
  .into(app);

  app.get('/', (req, res) => {
    app.log.debug('passei aqui');
    res.status(200).send();
  });
  
  app.use((err, req, res, next) => {
    const { name, message, stack } = err;
    if (name === 'ValidationError') res.status(400).json({ error: message });
    
    else if (name === 'RecursoIndevidoError') res.status(403).json({ error: message });
    else {
      const id = uuidv4();
      // console.log(message);
      app.log.error({ id, name, message, stack });
      res.status(500).json({ id, error: 'Falha interna' });
    }
    next(err);
  });

module.exports = app;