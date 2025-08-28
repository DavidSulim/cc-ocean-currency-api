import mongoose from 'mongoose';
import config from './config.js';

export async function connectDB() {
  mongoose.set('strictQuery', true);
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  await mongoose.connect(config.mongodbUri, { autoIndex: true });
  return mongoose.connection;
}
