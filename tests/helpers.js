import mongoose from 'mongoose';
import supertest from 'supertest';
import { server } from '../src/app.js';
import config from '../src/config.js';

export const request = supertest(server);

export async function closeDB() {
  await mongoose.connection.close();
}
