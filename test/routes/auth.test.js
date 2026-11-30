const request = require('supertest');
const app = require('../../src/app');

test('Should create a user by signup.', () => {
    return request(app).post('/auth/signup')
        .send({ name: 'Walter', email: `${Date.now()}@mail.com`, password: '123456' })
        .then((res) => {
            expect(res.status).toBe(201);
            expect(res.body.name).toBe('Walter');
            expect(res.body).toHaveProperty('email');
            expect(res.body).not.toHaveProperty('password');
        });
});

test('Should receive token when login', () => {
    const email = `${Date.now()}@mail.com`;
    return app.services.userService.createUser({
        name: 'John Dow', email, password: '123456'
    }
    ).then(() => {
        return request(app)
            .post('/auth/signin')
            .send({ email, password: '123456' })
            .then((res) => {
                expect(res.status).toBe(200);
                expect(res.body).toHaveProperty('token');
            });
    });
});

test('User can not be authenticated with wrong password', () => {
    const email = `${Date.now()}@mail.com`;
    return app.services.userService.createUser({
        name: 'John Dow', email, password: 12345 }
    ).then(() => { 
        return request(app)
        .post('/auth/signin')
        .send({ email, password: 54321 })
        .then((res) => {
            expect(res.status).toBe(400);
            expect(res.body.detail).toBe('Invalid user or password.');
        });
    });
});

test('User can not be authenticated with wrong password', () => {
    return request(app).post('/auth/signin')
        .send({ email: 'noExist@email.com', password: 54321 })
        .then((res) => {
            expect(res.status).toBe(400);
            expect(res.body.detail).toBe('Invalid user or password');
        });
});


test('It must not access a route without token', () => {
    return request(app).get('/users')
        .then((res) => {
            expect(res.status).toBe(401);
            expect(res.body.detail).toBe('Invalid user or password');
        });
}); 