import dotenv from 'dotenv';
dotenv.config();

const env = (k, def=null) => process.env[k] ?? def;

export default {
  port: parseInt(env('PORT', '3030'), 10),
  mongodbUri: env('MONGODB_URI', 'mongodb://localhost:27017/cc_ocean_currency'),
  rabbitUrl: env('RABBITMQ_URL', 'amqp://guest:guest@localhost:5672'),
  queueName: env('RABBITMQ_QUEUE', 'conversions'),
  enabledCron: String(env('ENABLE_CRON', 'false')).toLowerCase() === 'true',
  allowedFiat: (env('ALLOWED_FIAT', 'USD,EUR,MXN') || '').split(',').map(s => s.trim()).filter(Boolean),
  allowedCrypto: (env('ALLOWED_CRYPTO', 'bitcoin,ethereum,tether') || '').split(',').map(s => s.trim()).filter(Boolean)
};
