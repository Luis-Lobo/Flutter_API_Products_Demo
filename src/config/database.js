const knex = require('knex');
const knexLogger = require('knex-logger');

const config = require('../../knexfile');

const environment = process.env.NODE_ENV || 'development';
const connection = knex(config[environment]);

if (environment === 'development') {
  knexLogger(connection);
}

module.exports = connection;
