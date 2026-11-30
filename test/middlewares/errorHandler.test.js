process.env.JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || 'test-access-secret';

const express = require('express');
const request = require('supertest');
const jwt = require('jsonwebtoken');

const AppError = require('../../src/errors/AppError');
const ValidationError = require('../../src/errors/ValidationError');
const errorHandler = require('../../src/middlewares/errorHandler');
const app = require('../../src/app');
const db = require('../../src/config/database');

const PROBLEM_TYPE = /application\/problem\+json/;

const expectProblem = (res, status, instance) => {
  expect(res.status).toBe(status);
  expect(res.headers['content-type']).toMatch(PROBLEM_TYPE);
  expect(res.body).toMatchObject({
    type: expect.any(String),
    title: expect.any(String),
    status,
    detail: expect.any(String),
    instance,
  });
};

const buildApp = (error) => {
  const mini = express();
  mini.get('/boom', (req, res, next) => next(error));
  mini.use(errorHandler);
  return mini;
};

afterAll(() => db.destroy());

describe('errorHandler (unit)', () => {
  let consoleSpy;
  beforeEach(() => { consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {}); });
  afterEach(() => consoleSpy.mockRestore());

  test('AppError becomes a Problem Details with its status and message', async () => {
    const res = await request(buildApp(new AppError('User not found.', 404))).get('/boom');
    expectProblem(res, 404, '/boom');
    expect(res.body).toEqual({
      type: 'about:blank', title: 'Not Found', status: 404, detail: 'User not found.', instance: '/boom',
    });
    expect(consoleSpy).not.toHaveBeenCalled();
  });

  test('AppError keeps custom type, title and extensions without overriding reserved members', async () => {
    const err = new AppError('Invalid fields.', 422, {
      type: 'https://api.example.com/problems/validation',
      title: 'Validation failed',
      extensions: { errors: [{ field: 'name' }], status: 999 },
    });
    const res = await request(buildApp(err)).get('/boom');
    expectProblem(res, 422, '/boom');
    expect(res.body.type).toBe('https://api.example.com/problems/validation');
    expect(res.body.title).toBe('Validation failed');
    expect(res.body.errors).toEqual([{ field: 'name' }]);
  });

  test('ValidationError is an AppError with status 400', async () => {
    const err = new ValidationError('Bad input.');
    expect(err).toBeInstanceOf(AppError);
    expect(err).toBeInstanceOf(Error);
    const res = await request(buildApp(err)).get('/boom');
    expectProblem(res, 400, '/boom');
    expect(res.body.detail).toBe('Bad input.');
  });

  test('Unknown errors become 500 with generic detail, traceId and log', async () => {
    const res = await request(buildApp(new Error('secret SQL details'))).get('/boom');
    expectProblem(res, 500, '/boom');
    expect(res.body.detail).toBe('An unexpected error occurred.');
    expect(res.body.detail).not.toMatch(/secret/);
    expect(res.body.traceId).toEqual(expect.any(String));
    expect(consoleSpy).toHaveBeenCalled();
  });

  test('AppError with invalid status falls back to 500', async () => {
    const res = await request(buildApp(new AppError('weird', 200))).get('/boom');
    expectProblem(res, 500, '/boom');
  });

  test('Database errors wrapped in cause are mapped to proper statuses', async () => {
    const pgError = Object.assign(new Error('null value in column "rating"'), { code: '23502', column: 'rating' });
    let res = await request(buildApp(new Error('Error creating product', { cause: pgError }))).get('/boom');
    expectProblem(res, 400, '/boom');
    expect(res.body.detail).toBe('Field "rating" is required.');

    const unique = Object.assign(new Error('duplicate'), { code: '23505' });
    res = await request(buildApp(new Error('wrap', { cause: unique }))).get('/boom');
    expectProblem(res, 409, '/boom');

    const down = Object.assign(new Error('connect ECONNREFUSED'), { code: 'ECONNREFUSED' });
    res = await request(buildApp(new Error('wrap', { cause: down }))).get('/boom');
    expectProblem(res, 503, '/boom');
  });

  test('Delegates to Express when headers were already sent', () => {
    const err = new AppError('late', 400);
    const res = { headersSent: true, status: jest.fn() };
    const next = jest.fn();
    errorHandler(err, { originalUrl: '/x' }, res, next);
    expect(next).toHaveBeenCalledWith(err);
    expect(res.status).not.toHaveBeenCalled();
  });
});

describe('Error handling through the real app', () => {
  test('Unknown route returns 404 Problem Details', async () => {
    const res = await request(app).get('/apiDemo/does-not-exist');
    expectProblem(res, 404, '/apiDemo/does-not-exist');
    expect(res.body.detail).toBe('Route GET /apiDemo/does-not-exist not found.');
  });

  test('Malformed JSON returns 400 Problem Details', async () => {
    const res = await request(app)
      .post('/apiDemo/auth/signin')
      .set('Content-Type', 'application/json')
      .send('{"email": ');
    expectProblem(res, 400, '/apiDemo/auth/signin');
    expect(res.body.type).toBe('about:blank');
    expect(res.body.detail).toBe('Malformed JSON in request body.');
  });

  test('Signin without credentials returns 400 instead of crashing', async () => {
    const res = await request(app).post('/apiDemo/auth/signin');
    expectProblem(res, 400, '/apiDemo/auth/signin');
    expect(res.body.detail).toBe('Email and password are required.');
  });

  test('Refresh without token returns 401 Problem Details', async () => {
    const res = await request(app).post('/apiDemo/auth/refresh').send({});
    expectProblem(res, 401, '/apiDemo/auth/refresh');
    expect(res.headers['www-authenticate']).toBe('Bearer');
  });

  test('Protected route without token returns 401 Problem Details', async () => {
    const res = await request(app).get('/apiDemo/products');
    expectProblem(res, 401, '/apiDemo/products');
    expect(res.body.detail).toBe('Missing or invalid access token.');
  });

  test('Expired token returns 401 with specific detail', async () => {
    const token = jwt.sign(
      { id: 1, role: 'admin', exp: Math.floor(Date.now() / 1000) - 60 },
      process.env.JWT_ACCESS_SECRET,
    );
    const res = await request(app).get('/apiDemo/products').set('Authorization', `Bearer ${token}`);
    expectProblem(res, 401, '/apiDemo/products');
    expect(res.body.detail).toBe('Access token expired.');
  });

  test('Insufficient role returns 403 Problem Details', async () => {
    const token = jwt.sign({ id: 1, role: 'user' }, process.env.JWT_ACCESS_SECRET);
    const res = await request(app)
      .delete('/apiDemo/products/1')
      .set('Authorization', `Bearer ${token}`);
    expectProblem(res, 403, '/apiDemo/products/1');
  });

  test('Viewing another user profile returns 403 (not 404)', async () => {
    const token = jwt.sign({ id: 1, role: 'user' }, process.env.JWT_ACCESS_SECRET);
    const res = await request(app).get('/apiDemo/user/2').set('Authorization', `Bearer ${token}`);
    expectProblem(res, 403, '/apiDemo/user/2');
    expect(res.body.detail).toBe('Access denied. You can only view your own profile.');
  });

  test('Invalid id parameter returns 400 instead of hitting the database', async () => {
    const token = jwt.sign({ id: 1, role: 'admin' }, process.env.JWT_ACCESS_SECRET);
    const res = await request(app).get('/apiDemo/products/abc').set('Authorization', `Bearer ${token}`);
    expectProblem(res, 400, '/apiDemo/products/abc');
  });
});
