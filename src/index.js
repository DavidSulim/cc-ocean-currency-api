import config from './config.js';
import app, { server } from './app.js';

server.listen(config.port, () => {
  console.log(`🚀 Server listening on http://localhost:${config.port}`);
});
