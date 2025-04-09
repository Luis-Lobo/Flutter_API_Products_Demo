const request = require('supertest');
const app = require('../../src/app');

let server;

describe('Database Connection', () => {
  beforeAll((done) => {
    server = app.listen(0, done);
  });

  afterAll((done) => {
    server.close(done);
  });

  it('should connect to the database successfully', async () => {
    const response = await request(server) 
      .get('/apiDemo/test-db')
      .expect(200);

    expect(response.body.success).toBe(true);
  });
});