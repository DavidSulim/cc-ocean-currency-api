import { request, closeDB } from './helpers.js';

afterAll(async () => {
  await closeDB();
});

test('POST /convert validates input', async () => {
  const res = await request.post('/convert').send({ from: 'USD', to: 'USD', amount: 1 });
  expect(res.status).toBe(400);
});

test('POST /convert works after rates fetched', async () => {
  // Ensure rates are present (using real endpoint may fail on CI; in real project mock here)
  const rates = await request.get('/rates');
  if (!rates.body || rates.body.length < 2) {
    await request.post('/rates').send({ symbol: 'USD', type: 'fiat', value: 1, source: 'test' });
    await request.post('/rates').send({ symbol: 'MXN', type: 'fiat', value: 16, source: 'test' });
  }

  const res = await request.post('/convert').send({ from: 'USD', to: 'MXN', amount: 10 });
  expect(res.status).toBe(200);
  expect(res.body.result).toBeGreaterThan(0);
});
