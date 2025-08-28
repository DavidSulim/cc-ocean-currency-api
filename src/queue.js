import amqplib from 'amqplib';
import config from './config.js';

let _channel = null;

export async function getChannel() {
  if (_channel) return _channel;
  const conn = await amqplib.connect(config.rabbitUrl);
  const ch = await conn.createChannel();
  await ch.assertQueue(config.queueName, { durable: true });
  _channel = ch;
  return _channel;
}

export async function publishConversion(message) {
  try {
    const ch = await getChannel();
    const buf = Buffer.from(JSON.stringify(message));
    ch.sendToQueue(config.queueName, buf, { persistent: true });
  } catch (err) {
    console.error('RabbitMQ publish failed:', err.message);
  }
}
