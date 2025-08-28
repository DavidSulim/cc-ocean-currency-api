import cron from 'node:timers/promises';
import app from '../app.js';

// Lightweight hourly ticker using setInterval alternative
export function startRatesJob(servicePath='/rates/fetch') {
  async function tick() {
    try {
      await fetch(`http://localhost:${app.get('port')}${servicePath}`, { method: 'POST' });
      // eslint-disable-next-line no-console
      console.log('[cron] rates fetched');
    } catch (e) {
      console.error('[cron] fetch rates failed:', e.message);
    }
  }
  const id = setInterval(tick, 60 * 60 * 1000);
  return () => clearInterval(id);
}
