import * as queue from '../src/queue.js';
import { request, closeDB } from './helpers.js';

afterAll(async () => {
  await closeDB();
});

test('Conversion publishes to queue (mocked)', async () => {
  // Monkey-patch publishConversion
  const messages = [];
  const orig = queue.publishConversion;
  queue.publishConversion = (msg) => messages.push(msg);

  await request.post('/rates').send({ symbol: 'USD', type: 'fiat', value: 1, source: 'test' });
  await request.post('/rates').send({ symbol: 'MXN', type: 'fiat', value: 16, source: 'test' });

  const res = await request.post('/convert').send({ from: 'USD', to: 'MXN', amount: 1 });
  expect(res.status).toBe(200);
  expect(messages.length).toBeGreaterThan(0);

  // restore
  queue.publishConversion = orig;
});
