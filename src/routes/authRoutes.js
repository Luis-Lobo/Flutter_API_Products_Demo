const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const ValidationError = require('../errors/ValidationError');
const AppError = require('../errors/AppError');
const db = require('../config/database');

module.exports = (app) => {
    const signin = async (req, res, next) => {
        try {
            if (!req.body.email || !req.body.password) {
                throw new ValidationError('Email and password are required.');
            }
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
        try {
            const { refreshToken } = req.body;
            if (!refreshToken) throw new AppError('Refresh token not provided.', 401);

            const tokenDb = await db('refresh_tokens').where({ token: refreshToken }).first();
            if (!tokenDb || new Date() > new Date(tokenDb.expires_at)) {
                if (tokenDb) await db('refresh_tokens').where({ id: tokenDb.id }).del();
                throw new AppError('Invalid or expired refresh token. Please log in again.', 403);
            }

            // Versão síncrona do verify: com callback async, erros escapavam do try/catch.
            let decoded;
            try {
                decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
            } catch (verifyError) {
                throw new AppError('Invalid refresh token signature.', 403);
            }

            const user = await app.services.userService.getUserById(decoded.id);

            const newPayload = { id: user.id, name: user.name, email: user.email, role: user.role };
            const newAccessToken = jwt.sign(newPayload, process.env.JWT_ACCESS_SECRET, { expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN });
            const newRefreshToken = jwt.sign({ id: user.id }, process.env.JWT_REFRESH_SECRET);

            const expiresAt = new Date();
            expiresAt.setDate(expiresAt.getDate() + Number(process.env.REFRESH_TOKEN_EXPIRES_IN_DAYS));

            await db('refresh_tokens').where({ id: tokenDb.id }).update({ token: newRefreshToken, expires_at: expiresAt });
            res.status(200).json({ accessToken: newAccessToken, refreshToken: newRefreshToken });
        } catch (err) {
            next(err);
        }
    };

    app.post('/apiDemo/auth/signin', signin);
    app.post('/apiDemo/auth/refresh', refresh);
};