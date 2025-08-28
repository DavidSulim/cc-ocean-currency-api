import { request, closeDB } from './helpers.js';

afterAll(async () => {
  await closeDB();
});

test('GET /report returns a PDF', async () => {
  // Seed one conversion via API if needed
  await request.post('/rates').send({ symbol: 'USD', type: 'fiat', value: 1, source: 'test' });
  await request.post('/rates').send({ symbol: 'EUR', type: 'fiat', value: 0.9, source: 'test' });

  await request.post('/convert').send({ from: 'USD', to: 'EUR', amount: 5 });

  const res = await request.get('/report');
  expect(res.status).toBe(200);
  expect(res.headers['content-type']).toContain('application/pdf');
  expect(res.body).toBeInstanceOf(Buffer);
});
