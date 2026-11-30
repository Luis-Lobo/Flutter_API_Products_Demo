const request = require('supertest');
const app = require('../../src/app');
const db = require('../../src/config/database');

describe('Products API', () => {
  let testProduct;

  const now = new Date();
  const threeDaysLater = new Date();
  threeDaysLater.setDate(threeDaysLater.getDate() + 3);

  beforeAll(async () => {
    await db.migrate.latest();
    [testProduct] = await db('products').insert({
      name: 'shoes',
      description: 'desc',
      category: 'footwear',
      image: 'path_image',
      quantity: 10,
      price: 50.2,
      rating: 4.5,
      created_at: now.toISOString(),
      updated_at: threeDaysLater.toISOString(),
    }).returning('*');
  });

  afterAll(async () => {
    await db.destroy();
  });

  test('GET /apiDemo/products - should return all products', async () => {
    const response = await request(app)
      .get('/apiDemo/products')
      .expect(200);

    expect(response.body.length).toBeGreaterThan(0);
  });

  test('POST /apiDemo/products - should create a new product', async () => {
    const newProduct = {
      name: 'New Product',
      price: 50.99,
      quantity: 5,
      rating: 3.5,
    };

    const response = await request(app)
      .post('/apiDemo/products')
      .send(newProduct)
      .expect(201);
      expect({
        ...response.body,
        price: parseFloat(response.body.price),
        rating: parseFloat(response.body.rating)
      }).toMatchObject(newProduct);
  });

  test('Should not insert product with no name', () => request(app).post('/apiDemo/products')
  .send({
    id: 10,
    description: 'desc',
    category: 'footwear',
    image: 'path_image',
    quantity: 10,
    price: 50.2,
    rating: 4.5,
    created_at: now,
    updated_at: threeDaysLater,
  })
  .then((res) => {
    expect(res.status).toBe(400);
    expect(res.body.detail).toBe('Name and price are required.');
  }));

  test('Should not insert a product with an already existing name', () => request(app).post('/apiDemo/products')
  .send({
    id: 10,
    name: 'shoes',
    description: 'desc',
    category: 'footwear',
    image: 'path_image',
    quantity: 10,
    price: 50.2,
    rating: 4.5,
    created_at: now,
    updated_at: threeDaysLater,
  })
  .then((res) => {
    expect(res.status).toBe(400);
    expect(res.body.detail).toBe('A product with this name already exists.');
  }));

  test('PUT /apiDemo/products/:id - should update a product', async () => {
    const updates = { price: 89.99 };
    const response = await request(app)
      .put(`/apiDemo/products/${testProduct.id}`)
      .send(updates)
      .expect(200);
    expect(response.body.price).toBe('89.99');
  });

  test('DELETE /apiDemo/products/:id - should delete a product', async () => {
    await request(app)
      .delete(`/apiDemo/products/${testProduct.id}`)
      .expect(204);
    const deleted = await db('products').where({ id: testProduct.id }).first();
    expect(deleted).toBeUndefined();
  });
}); 

/* 

test('Should insert a product successfully', () => request(app).post('/apiDemo/products')
  .send({
    id: 10,
    name: 'shoes',
    description: 'desc',
    category: 'footwear',
    image: 'path_image',
    quantity: 10,
    price: 50.2,
    rating: 4.5,
    created_at: now,
    update_at: threeDaysLater,
  })
  .then((res) => {
    expect(res.status).toBe(201);
    expect(res.body.id).toBe(10);
    expect(res.body.name).toBe('shoes');
    expect(res.body.description).toBe('desc');
    expect(res.body.category).toBe('footwear');
    expect(res.body.quantity).toBe(10);
    expect(res.body.price).toBe(50.2);
    expect(res.body.rating).toBe(4.5);
    expect(res.body.created_at).toBe(now);
    expect(res.body.update_at).toBe(threeDaysLater);
  })); 

/* test('Should not insert product with no name', () => request(app).post('/products')
  .send({
    id: 10,
    description: 'desc',
    category: 'footwear',
    image: 'path_image',
    quantity: 10,
    price: 50.2,
    rating: 4.5,
    created_at: now,
    update_at: threeDaysLater,
  })
  .then((res) => {
    expect(res.status).toBe(400);
    expect(res.body.detail).toBe('Must insert name.');
  }));

  test('Should not insert a product with an already existing name', () => request(app).post('/products')
  .send({
    id: 10,
    name: 'shoes',
    description: 'desc',
    category: 'footwear',
    image: 'path_image',
    quantity: 10,
    price: 50.2,
    rating: 4.5,
    created_at: now,
    update_at: threeDaysLater,
  })
  .then((res) => {
    expect(res.status).toBe(400);
    expect(res.body.detail).toBe('A product with this name already exists.');
  })); */
 