const request = require('supertest');
const app = require('../../src/app');

describe('Users API', () => {

  test('GET /apiDemo/users - Should return all users', () => {
    return request(app).get('/apiDemo/users')
      .then((res) => {
        expect(res.status).toBe(200);
        expect(res.body.length).toBeGreaterThanOrEqual(0);
      });
  }); 

  test('GET /apiDemo/users - Should insert user with success', () => {
    return request(app).post('/apiDemo/users')
      .send({ name: 'Walter Smith', email: 'wm@gmail.com', password: '123'})
      .then((res) => {
        expect(res.status).toBe(201);
        expect(res.body.name).toBe('Walter Smith');
        expect(res.body.email).toBe('wm@gmail.com');
        expect(res.body.password).toBe('123');
      });
  }); 

    /*test('GET /apiDemo/users - Should return all users', async () => {
        const response = await request(app)
          .get('/apiDemo/users')
          .expect(200);
    
        expect(response.body.length).toBeGreaterThan(0);
      }); */

   /* test('POST /apiDemo/products - Should register a new user', async () => {
        const newUser = {
          name: 'John Doe',
          email: 'johndoe@gmail.com',
          password: '123',
        };
    
        const response = await request(app)
          .post('/apiDemo/users')
          .send(newUser)
          .expect(201);
          expect({
            ...response.body,
            name:  response.body.name,
            email: response.body.email
          }).toMatchObject(newUser);
      }); */
    
});

