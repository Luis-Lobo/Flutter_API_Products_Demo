const passport = require('passport');
const { Strategy, ExtractJwt } = require('passport-jwt');

module.exports = (app) => {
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

    return {
        authenticate: () => passport.authenticate('jwt', { session: false })
    };
};