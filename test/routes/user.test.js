const request = require('supertest');
const jwt = require('jwt-simple');

const app = require('../../src/app');

const MAIN_ROUTE = '/apiDemo/users';
const email = `${Date.now()}@mail.com`;
let user;

beforeAll(async () => {
  const res = await app.services.userService.createUser({ name: 'User Account', email: `${Date.now()}@mail.com`, password: '123456' });
  user = { ...res[0] };
  user.token = jwt.encode(user, 'Segredo!');
});

test('Should return all users.', () => {
  return request(app).get(MAIN_ROUTE)
    .set('authorization', `bearer ${user.token}`)
    .then((res) => {
      expect(res.status).toBe(200);
      expect(res.body.length).toBeGreaterThan(0);
    });
});

test('Should insert user with success.', () => {
  return request(app).post(MAIN_ROUTE)
    .send({ name: 'Walter Mitty', email, password: '123456' })
    .set('authorization', `bearer ${user.token}`)
    .then((res) => {
      expect(res.status).toBe(201);
      expect(res.body.name).toBe('Walter Mitty');
      expect(res.body.email).toBe(email);
      expect(res.body).not.toHaveProperty('password');
    });
});

test('Must store encrypted password.', async () => {
  const res = await request(app).post(MAIN_ROUTE)
    .send({ name: 'Walter Mitty', email: `${Date.now()}@mail.com`, password: '123456' })
    .set('authorization', `bearer ${user.token}`);
  expect(res.status).toBe(201);

  const { id } = res.body;
  const userDB = await app.services.userService.getUserById(id);
  expect(userDB.password).not.toBeUndefined();
  expect(userDB.password).not.toBe('123456');
});

test('You should not create a user without a name.', () => {
  return request(app).post(MAIN_ROUTE)
    .send({ email: 'walter@mail.com', password: '123456' })
    .set('authorization', `bearer ${user.token}`)
    .then((res) => {
      expect(res.status).toBe(400);
      expect(res.body.detail).toBe('Name is a mandatory attribute.');
    });
});

test('You should not create a user without an email.', async () => {
  const result = await request(app).post(MAIN_ROUTE)
    .send({ name: 'Walter Mitty', password: '123456' })
    .set('authorization', `bearer ${user.token}`);
  expect(result.status).toBe(400);
  expect(result.body.detail).toBe('Email is a mandatory attribute.');
});

test('You should not create a user without a password.', (done) => {
  request(app).post(MAIN_ROUTE)
    .send({ name: 'Walter Mitty',email: 'walter@mail.com' })
    .set('authorization', `bearer ${user.token}`)
    .then((res) => {
      expect(res.status).toBe(400);
      expect(res.body.detail).toBe('Password is a mandatory attribute.');
      done();
    })
    .catch(err => done.fail(err));
});

test('You should not create a user with existing email.', () => {
  return request(app).post(MAIN_ROUTE)
    .send({ name: 'Walter Mitty', email, password: '123456' })
    .set('authorization', `bearer ${user.token}`)
    .then((res) => {
      expect(res.status).toBe(409);
      expect(res.body.detail).toBe('There is already a user with that email.');
    });
});