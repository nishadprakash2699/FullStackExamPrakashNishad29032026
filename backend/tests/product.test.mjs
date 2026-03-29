import request from 'supertest';
import app from '../src/app.js';

describe('Products API', () => {
  it('returns 404 for invalid id', async () => {
    const res = await request(app).get('/api/products/invalid');
    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('error');
  });

  it('health endpoint works', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('status', 'ok');
  });
});
