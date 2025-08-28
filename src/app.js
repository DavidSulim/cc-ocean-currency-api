import feathers from '@feathersjs/feathers';
import express from '@feathersjs/express';
import socketio from '@feathersjs/socketio';
import http from 'http';
import config from './config.js';
import { connectDB } from './db.js';
import registerRatesService from './services/rates/rates.service.js';
import registerConvertService from './services/convert/convert.service.js';
import registerReportService from './services/report/report.service.js';
import channels from './channels.js';

const app = express(feathers());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// basic health
app.get('/', (_, res) => res.json({ ok: true, name: 'cc-ocean-currency-api' }));

// Attach Feathers REST
app.configure(express.rest());

// setup server + socket.io (bonus)
const server = http.createServer(app);
const io = socketio(server, { cors: { origin: '*' } });
channels(app, io);
app.set('io', io);
app.set('port', config.port);

// Services
registerRatesService(app);
registerConvertService(app, io);
registerReportService(app);

// Error handler
app.use(express.errorHandler());

// DB connect on import
connectDB().then(() => console.log('Mongo connected')).catch(e => console.error('Mongo error', e));

export { app as default, server };
