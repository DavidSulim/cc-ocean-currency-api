import axios from 'axios';
import Rate from '../../models/Rate.js';
import config from '../../config.js';

export default function registerRatesService(app) {
  const basePath = '/rates';

  // GET /rates
  app.get(basePath, async (req, res, next) => {
    try {
      const rates = await Rate.find({}).lean();
      res.json(rates);
    } catch (err) { next(err); }
  });

  // POST /rates/fetch -> fetch from external sources and upsert
  app.post(basePath + '/fetch', async (req, res, next) => {
    try {
      const { allowedFiat, allowedCrypto } = config;

      // 1) FIAT via exchangerate.host relative to USD
      const fiatResp = await axios.get('https://api.exchangerate.host/latest', {
        params: { base: 'USD', symbols: allowedFiat.join(',') }
      });
      const fiatRates = fiatResp.data && fiatResp.data.rates ? fiatResp.data.rates : {};

      // 2) Crypto via CoinGecko vs USD
      const cryptoResp = await axios.get('https://api.coingecko.com/api/v3/simple/price', {
        params: { ids: allowedCrypto.join(','), vs_currencies: 'usd' }
      });
      const cryptoRates = cryptoResp.data || {};

      // Upsert FIAT (store symbol price vs USD; for USD store 1)
      const ops = [];
      for (const sym of allowedFiat) {
        const val = sym === 'USD' ? 1 : (fiatRates[sym] || null);
        if (val) {
          ops.push(Rate.updateOne(
            { symbol: sym, type: 'fiat' },
            { $set: { against: 'USD', value: val, source: 'exchangerate.host', fetchedAt: new Date() } },
            { upsert: true }
          ));
        }
      }

      // Upsert Crypto (symbol = uppercase id, value = USD price)
      for (const id of Object.keys(cryptoRates)) {
        const usdVal = cryptoRates[id]?.usd;
        if (usdVal) {
          ops.push(Rate.updateOne(
            { symbol: id.toUpperCase(), type: 'crypto' },
            { $set: { against: 'USD', value: usdVal, source: 'coingecko', fetchedAt: new Date() } },
            { upsert: true }
          ));
        }
      }

      await Promise.all(ops);
      const all = await Rate.find({}).lean();
      res.json({ updated: ops.length, rates: all });
    } catch (err) { next(err); }
  });

  // POST /rates -> manual upsert
  import('../..//validators/rate.schema.js').then(async ({ rateUpsertSchema }) => {}); // noop to make bundlers happy

  app.post(basePath, async (req, res, next) => {
    try {
      const { rateUpsertSchema } = await import('../../validators/rate.schema.js');
      const { value, error } = rateUpsertSchema.validate(req.body);
      if (error) return res.status(400).json({ error: error.message });
      const doc = await Rate.findOneAndUpdate(
        { symbol: value.symbol, type: value.type },
        { $set: { ...value, fetchedAt: new Date() } },
        { upsert: true, new: true }
      );
      res.json(doc);
    } catch (err) { next(err); }
  });
}
