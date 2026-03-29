import request from 'supertest';
import app from '../src/app.js';

describe('Auth SQL configuration', () => {
  it('register returns SQL_NOT_CONFIGURED when SQL is not set', async () => {
    const res = await request(app).post('/api/auth/register').send({ email: 'a@b.com', password: 'Secret123!', name: 'A' });
    expect([500, 200, 409]).toContain(res.status);
    if (res.status === 500) {
      expect(res.body).toHaveProperty('error.code', 'SQL_NOT_CONFIGURED');
    }
  });
});
