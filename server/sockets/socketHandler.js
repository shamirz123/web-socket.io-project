const Drawing = require('../models/Drawing');

module.exports = (io) => {
  const activeDrawings = new Map(); // Tracks users in each drawing room
  const connectedUsers = new Map(); // Tracks connected users

  io.on('connection', (socket) => {
    console.log(`🔌 User connected: ${socket.id}`);

    // Handle joining a drawing room
    socket.on('join-drawing', async (data) => {
      const { drawingId, user } = data;
      try {
        const drawing = await Drawing.findById(drawingId);
        if (!drawing) {
          socket.emit('error', { msg: 'Drawing not found' });
          return;
        }
        socket.join(drawingId);
        connectedUsers.set(socket.id, { ...user, socketId: socket.id });

        if (!activeDrawings.has(drawingId)) {
          activeDrawings.set(drawingId, new Map());
        }
        activeDrawings.get(drawingId).set(socket.id, user);

        socket.to(drawingId).emit('user-joined', user);
        const roomUsers = Array.from(activeDrawings.get(drawingId).values());
        io.to(drawingId).emit('users-update', roomUsers);
        console.log(`👤 ${user.username} joined drawing: ${drawingId}`);
      } catch (err) {
        console.error('Join drawing error:', err);
        socket.emit('error', { msg: 'Server error' });
      }
    });

    // Drawing events
    socket.on('drawing-start', async (data) => {
      try {
        const { drawingId, startX, startY, color, width } = data;
        const stroke = { startX, startY, endX: startX, endY: startY, color, width, timestamp: new Date() };
        await Drawing.findByIdAndUpdate(drawingId, { $push: { strokes: stroke } });
        socket.to(drawingId).emit('drawing-start', {
          ...stroke,
          userId: connectedUsers.get(socket.id)?.id,
          timestamp: new Date()
        });
      } catch (err) {
        console.error('Drawing start error:', err);
        socket.emit('error', { msg: 'Server error' });
      }
    });

    socket.on('drawing-move', async (data) => {
      try {
        const { drawingId, startX, startY, endX, endY, color, width } = data;
        const stroke = { startX, startY, endX, endY, color, width, timestamp: new Date() };
        await Drawing.findByIdAndUpdate(drawingId, { $push: { strokes: stroke } });
        socket.to(drawingId).emit('drawing-move', {
          ...stroke,
          userId: connectedUsers.get(socket.id)?.id,
          timestamp: new Date()
        });
      } catch (err) {
        console.error('Drawing move error:', err);
        socket.emit('error', { msg: 'Server error' });
      }
    });

    socket.on('drawing-end', (data) => {
      socket.to(data.drawingId).emit('drawing-end', {
        userId: connectedUsers.get(socket.id)?.id,
        timestamp: new Date()
      });
    });

    socket.on('clear-canvas', async (data) => {
      try {
        await Drawing.findByIdAndUpdate(data.drawingId, { strokes: [] });
        socket.to(data.drawingId).emit('clear-canvas', {
          userId: connectedUsers.get(socket.id)?.id,
          timestamp: new Date()
        });
      } catch (err) {
        console.error('Clear canvas error:', err);
        socket.emit('error', { msg: 'Server error' });
      }
    });

    socket.on('undo-action', async (data) => {
      try {
        await Drawing.findByIdAndUpdate(data.drawingId, { $pop: { strokes: -1 } });
        socket.to(data.drawingId).emit('undo-action', {
          userId: connectedUsers.get(socket.id)?.id,
          timestamp: new Date()
        });
      } catch (err) {
        console.error('Undo error:', err);
        socket.emit('error', { msg: 'Server error' });
      }
    });

    socket.on('redo-action', (data) => {
      socket.to(data.drawingId).emit('redo-action', {
        userId: connectedUsers.get(socket.id)?.id,
        timestamp: new Date()
      });
    });

    socket.on('tool-changed', (data) => {
      socket.to(data.drawingId).emit('tool-changed', {
        ...data,
        userId: connectedUsers.get(socket.id)?.id,
        timestamp: new Date()
      });
    });

    // Chat events
    socket.on('send-message', (data) => {
      const user = connectedUsers.get(socket.id);
      if (user) {
        const chatMessage = {
          id: Date.now().toString(),
          userId: user.id,
          username: user.username,
          avatar: user.avatar,
          message: data.message,
          timestamp: new Date()
        };
        io.to(data.drawingId).emit('new-message', chatMessage);
      }
    });

    socket.on('typing-start', (data) => {
      socket.to(data.drawingId).emit('user-typing', {
        username: data.username,
        userId: connectedUsers.get(socket.id)?.id
      });
    });

    socket.on('typing-stop', (data) => {
      socket.to(data.drawingId).emit('user-stop-typing', {
        username: data.username,
        userId: connectedUsers.get(socket.id)?.id
      });
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      const user = connectedUsers.get(socket.id);
      if (user) {
        console.log(`🔌 User disconnected: ${user.username} (${socket.id})`);
        activeDrawings.forEach((users, drawingId) => {
          if (users.has(socket.id)) {
            users.delete(socket.id);
            socket.to(drawingId).emit('user-left', {
              id: user.id,
              username: user.username,
              timestamp: new Date()
            });
            const roomUsers = Array.from(users.values());
            io.to(drawingId).emit('users-update', roomUsers);
          }
        });
        connectedUsers.delete(socket.id);
      }
    });
  });
};