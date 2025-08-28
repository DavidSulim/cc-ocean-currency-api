import Rate from '../../models/Rate.js';
import Conversion from '../../models/Conversion.js';
import { publishConversion } from '../../queue.js';

export default function registerConvertService(app, io) {
  const basePath = '/convert';

  // POST /convert
  app.post(basePath, async (req, res, next) => {
    try {
      const { convertSchema } = await import('../../validators/convert.schema.js');
      const { value, error } = convertSchema.validate(req.body);
      if (error) return res.status(400).json({ error: error.message });

      const { from, to, amount } = value;

      // Try direct rates (assuming stored as value against USD)
      // We'll compute: amount_in_usd = amount * (USD per 1 FROM) => if 'FROM' is fiat/crypto done via value
      const fromRate = await Rate.findOne({ symbol: from, $or: [{ type: 'fiat' }, { type: 'crypto' }] });
      const toRate = await Rate.findOne({ symbol: to, $or: [{ type: 'fiat' }, { type: 'crypto' }] });

      if (!fromRate || !toRate) {
        return res.status(400).json({ error: 'Missing rate(s). Fetch /rates/fetch or upsert manually first.' });
      }

      // stored value means 1 SYMBOL = value USD (for fiat USD=1, for others from exchangerate or coingecko)
      const amountInUSD = amount * fromRate.value;
      const result = amountInUSD / toRate.value;
      const rate = result / amount; // implied from->to rate

      const conv = await Conversion.create({
        from, to, amount, rate, result
      });

      // publish to RabbitMQ
      publishConversion({
        id: String(conv._id),
        from, to, amount, rate, result, createdAt: conv.createdAt
      });

      // broadcast via websocket if enabled
      if (io) {
        io.emit('conversion:new', {
          id: String(conv._id),
          from, to, amount, rate, result, createdAt: conv.createdAt
        });
      }

      res.json({
        from, to, amount, rate, result, at: conv.createdAt
      });
    } catch (err) { next(err); }
  });
}
