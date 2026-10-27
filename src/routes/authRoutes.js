const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const ValidationError = require('../errors/ValidationError');
const db = require('../config/database'); 

module.exports = (app) => {
    const signin = async (req, res, next) => {
        try {
            const user = await app.services.userService.getUserByEmail({ email: req.body.email });
            if (!user || !bcrypt.compareSync(req.body.password, user.password)) {
                throw new ValidationError('Invalid username or password.');
            }

            const payload = { id: user.id, name: user.name, email: user.email, role: user.role };
            const accessToken = jwt.sign(payload, process.env.JWT_ACCESS_SECRET, { expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN });
            const refreshToken = jwt.sign({ id: user.id }, process.env.JWT_REFRESH_SECRET);
            
            const expiresAt = new Date();
            expiresAt.setDate(expiresAt.getDate() + Number(process.env.REFRESH_TOKEN_EXPIRES_IN_DAYS));

            await db('refresh_tokens').insert({ user_id: user.id, token: refreshToken, expires_at: expiresAt });
            res.status(200).json({ accessToken, refreshToken });
        } catch (err) {
            next(err);
        }
    };

    const refresh = async (req, res, next) => {
        const { refreshToken } = req.body;
        if (!refreshToken) return res.status(401).json({ error: 'Refresh Token not provided.' });

        try {
            const tokenDb = await db('refresh_tokens').where({ token: refreshToken }).first();
            if (!tokenDb || new Date() > new Date(tokenDb.expires_at)) {
                if (tokenDb) await db('refresh_tokens').where({ id: tokenDb.id }).del();
                return res.status(403).json({ error: 'Invalid or expired Refresh Token. Please log in again.' });
            }

            jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET, async (err, decoded) => {
                if (err) return res.status(403).json({ error: 'Invalid signature.' });

                const user = await app.services.userService.getUserById(decoded.id);
                if (!user) return res.status(404).json({ error: 'User not found.' });

                const newPayload = { id: user.id, name: user.name, email: user.email, role: user.role };
                const newAccessToken = jwt.sign(newPayload, process.env.JWT_ACCESS_SECRET, { expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN });
                const newRefreshToken = jwt.sign({ id: user.id }, process.env.JWT_REFRESH_SECRET);
                
                const expiresAt = new Date();
                expiresAt.setDate(expiresAt.getDate() + Number(process.env.REFRESH_TOKEN_EXPIRES_IN_DAYS));
                
                await db('refresh_tokens').where({ id: tokenDb.id }).update({ token: newRefreshToken, expires_at: expiresAt });
                res.status(200).json({ accessToken: newAccessToken, refreshToken: newRefreshToken });
            });
        } catch (err) {
            next(err);
        }
    };

    app.post('/apiDemo/auth/signin', signin);
    app.post('/apiDemo/auth/refresh', refresh);
};