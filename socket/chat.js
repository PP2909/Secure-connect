const { verifyToken, extractToken } = require('../utils/token');
const bus = require('../events/bus');

module.exports = function initChat(io) {
  // Authenticate every socket using the JWT (auth payload, header or cookie)
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || extractToken(socket.handshake.headers);
    if (!token) return next(new Error('No token provided'));
    try {
      socket.user = verifyToken(token);
      next();
    } catch {
      next(new Error('Invalid or expired token'));
    }
  });

  const joinRoom = (socket, room) => {
    socket.join(room);
    socket.data.room = room;
    console.log(`${socket.id} joined room ${room}`);
    io.to(room).emit('system', { room, text: `${socket.user.username} joined ${room}` });
  };

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);
    joinRoom(socket, 'general');

    socket.on('joinRoom', (room) => {
      if (typeof room !== 'string' || !room.trim()) return;
      socket.leave(socket.data.room);
      joinRoom(socket, room.trim());
    });

    socket.on('chatMessage', ({ room, text } = {}) => {
      room = room || socket.data.room;
      if (!text || !text.trim() || !socket.rooms.has(room)) return;
      const msg = { room, user: socket.user.username, text: text.trim(), time: new Date().toISOString() };
      console.log(`[${room}] ${msg.user}: ${msg.text}`);
      bus.emit('chat:message', msg);
      io.to(room).emit('chatMessage', msg);
    });

    socket.on('typing', () => socket.to(socket.data.room).emit('typing', socket.user.username));

    socket.on('disconnect', () => console.log(`User disconnected: ${socket.id}`));
  });
};
