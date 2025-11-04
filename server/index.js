const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// Import configurations and routes
const connectDB = require('./config/database');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const drawingRoutes = require('./routes/drawings');
const setupSocket = require('./sockets/socketHandler');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true
  }
});

// Connect to Database first
connectDB().then(() => {
  console.log('✅ Database connected successfully');

  // Middleware - MUST come before routes
  app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
  }));
  
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));
  
  // Static files - only if you have a built React app
  // app.use(express.static(path.join(__dirname, '../client/build')));

  // Routes - MUST come after middleware
  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/drawings', drawingRoutes);

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ 
      status: 'OK', 
      message: 'ArtVerse Server is running',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
      version: '1.0.0'
    });
  });

  // Test route to verify routing is working
  app.get('/api/test', (req, res) => {
    res.json({ message: 'API is working!' });
  });

  // Setup Socket.io
  setupSocket(io);

  // ✅ FIXED: 404 Handler for API routes - Use explicit approach
  app.use('/api', (req, res, next) => {
    if (req.path.startsWith('/api/')) {
      return res.status(404).json({ 
        success: false,
        error: `API endpoint ${req.method} ${req.originalUrl} not found` 
      });
    }
    next();
  });

  // Serve React App (must be last) - only if you have a built React app
  // app.get('*', (req, res) => {
  //   res.sendFile(path.join(__dirname, '../client/build', 'index.html'));
  // });

  // Error Handling Middleware
  app.use((error, req, res, next) => {
    console.error('Unhandled Error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Internal server error' 
    });
  });

  const PORT = process.env.PORT || 5000;

  server.listen(PORT, () => {
    console.log(`
🎨 ArtVerse Server Started Successfully!
📍 Port: ${PORT}
🌍 Environment: ${process.env.NODE_ENV || 'development'}
📡 WebSocket: Enabled
🗄️ Database: Connected
🔐 Authentication: Ready
🖌️ Drawing Routes: Ready
👤 User Routes: Ready
✨ All systems operational!
    `);
  });
}).catch(error => {
  console.error('❌ Failed to start server:', error);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down server gracefully...');
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});

module.exports = app;