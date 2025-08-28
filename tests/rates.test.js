import nock from 'nock';
import { request, closeDB } from './helpers.js';

afterAll(async () => {
  await closeDB();
});

test('POST /rates/fetch persists rates', async () => {
  // mock exchangerate.host
  nock('https://api.exchangerate.host')
    .get('/latest')
    .query(true)
    .reply(200, { rates: { USD: 1, EUR: 0.9, MXN: 16 } });
  // mock coingecko
  nock('https://api.coingecko.com')
    .get('/api/v3/simple/price')
    .query(true)
    .reply(200, { bitcoin: { usd: 60000 }, ethereum: { usd: 3000 }, tether: { usd: 1 } });

  const res = await request.post('/rates/fetch');
  expect(res.status).toBe(200);
  expect(res.body.updated).toBeGreaterThan(0);
});
