const socketIO = require('socket.io');

let io = null;

const initSocket = (server) => {
  io = socketIO(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:3000',
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    console.log(`\x1b[36m[Socket.io Connected]: ${socket.id}\x1b[0m`);

    // Clients emit 'join' with their unique userId to bind to private updates
    socket.on('join', (userId) => {
      if (userId) {
        socket.join(userId.toString());
        console.log(`\x1b[36m[Socket.io User Joined Room]: User ${userId} joined room ${userId}\x1b[0m`);
      }
    });

    socket.on('leave', (userId) => {
      if (userId) {
        socket.leave(userId.toString());
        console.log(`\x1b[36m[Socket.io User Left Room]: User ${userId} left room ${userId}\x1b[0m`);
      }
    });

    socket.on('disconnect', () => {
      console.log(`\x1b[36m[Socket.io Disconnected]: ${socket.id}\x1b[0m`);
    });
  });

  return io;
};

const getIO = () => {
  return io;
};

module.exports = {
  initSocket,
  getIO,
};
