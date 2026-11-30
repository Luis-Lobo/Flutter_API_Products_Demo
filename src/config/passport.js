const passport = require('passport');
const { Strategy, ExtractJwt } = require('passport-jwt');
const AppError = require('../errors/AppError');

module.exports = () => {
  const params = {
    secretOrKey: process.env.JWT_ACCESS_SECRET,
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  };

  const strategy = new Strategy(params, (payload, done) => {
    if (payload) {
      return done(null, { ...payload });
    }
    return done(null, false);
  });

  passport.use(strategy);


  const authenticate = () => (req, res, next) => passport.authenticate(
    'jwt',
    { session: false },
    (err, user, info) => {
      if (err) return next(err);
      if (!user) {
        const message = info && info.name === 'TokenExpiredError'
          ? 'Access token expired.'
          : 'Missing or invalid access token.';
        return next(new AppError(message, 401));
      }
      req.user = user;
      return next();
    },
  )(req, res, next);

  return { authenticate };
};
