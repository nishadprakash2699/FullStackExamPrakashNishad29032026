import request from 'supertest';
import app from '../src/app.js';

describe('Security and Auth Requirements', () => {
  it('cart endpoints require auth', async () => {
    const res = await request(app).get('/api/cart');
    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty('error.code', 'UNAUTHENTICATED');
  });

  it('orders checkout requires auth', async () => {
    const res = await request(app).post('/api/orders/checkout').send({});
    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty('error.code', 'UNAUTHENTICATED');
  });
});
