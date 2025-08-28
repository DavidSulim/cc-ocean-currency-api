export default function(app, io) {
  // When a client connects you could segment rooms if needed
  io.on('connection', (socket) => {
    // eslint-disable-next-line no-console
    console.log('Client connected:', socket.id);
  });
}
