const { Server } = require('socket.io');
const Message = require('../models/Message');
const AutoReplyGenerator = require('../utils/autoReply');

const onlineUsers = new Map();

function setupSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: "http://localhost:5173",
      methods: ["GET", "POST"],
      credentials: true
    }
  });

  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    // User joins the chat
    socket.on('user_join', async (username) => {
      onlineUsers.set(socket.id, username);
      
      // Send welcome message
      await sendSystemMessage(io, `Welcome to the chat, ${username}! 🎉 How can I help you today?`);
      
      // Notify others
      await sendSystemMessage(socket, `${username} joined the chat`, true);
      
      // Update online users
      io.emit('online_users', Array.from(onlineUsers.values()));
    });

    // Handle incoming messages
    socket.on('send_message', async (messageData) => {
      try {
        const message = new Message({
          user: messageData.user,
          text: messageData.text,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: 'user'
        });

        const savedMessage = await message.save();
        io.emit('new_message', savedMessage);

        // Generate auto-reply
        setTimeout(async () => {
          const replyText = AutoReplyGenerator.generateReply(messageData.text, messageData.user);
          await sendSystemMessage(io, replyText);
        }, 1000);

      } catch (error) {
        console.error('Error handling message:', error);
        socket.emit('error', 'Failed to send message');
      }
    });

    // Typing indicators
    socket.on('typing_start', (username) => {
      socket.broadcast.emit('user_typing', username);
    });

    socket.on('typing_stop', (username) => {
      socket.broadcast.emit('user_stop_typing', username);
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      const username = onlineUsers.get(socket.id);
      if (username) {
        onlineUsers.delete(socket.id);
        sendSystemMessage(io, `${username} left the chat`, true);
        io.emit('online_users', Array.from(onlineUsers.values()));
      }
      console.log('Client disconnected:', socket.id);
    });
  });

  return io;
}

// Helper function to send system messages
async function sendSystemMessage(target, text, broadcast = false) {
  const systemMessage = new Message({
    user: 'System',
    text,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    type: 'server'
  });

  try {
    const savedMessage = await systemMessage.save();
    if (broadcast) {
      target.broadcast.emit('new_message', savedMessage);
    } else {
      target.emit('new_message', savedMessage);
    }
  } catch (error) {
    console.error('Error sending system message:', error);
  }
}

module.exports = setupSocket;