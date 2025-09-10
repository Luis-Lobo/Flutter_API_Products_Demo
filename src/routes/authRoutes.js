const jwt = require('jwt-simple');
const bcrypt = require('bcrypt');
const ValidationError = require('../errors/ValidationError');
const secret = 'Segredo!';


module.exports = (app) => {
    const signin = (req, res, next) => {
        app.services.userService.getUserByEmail({ email: req.body.email })
            .then((user) => {
                if (!user) {throw new ValidationError('User not found')}
                if (bcrypt.compareSync(req.body.password, user.password)) {
                    const payload = {
                        id: user.id,
                        name: user.name,
                        email: user.email
                    };
                    const token = jwt.encode(payload, secret);
                    res.status(200).json({ token });
                } else throw new ValidationError('Invalid user or password.');
            }).catch(err => next(err));
    };
    return { signin }
}