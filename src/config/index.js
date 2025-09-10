module.exports = {
  jwtSecret: process.env.JWT_SECRET || 'Segredo!',
  environment: process.env.NODE_ENV || 'development'
};