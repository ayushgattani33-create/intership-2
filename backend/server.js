require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const connectDB = require('./config/db');
const { initSocket } = require('./sockets/socketHandler');

// Routes
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');

// Initialize DB
connectDB();

const app = express();
const server = http.createServer(app);

// Initialize Socket.io
initSocket(server);

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Logger Middleware
app.use((req, res, next) => {
  console.log(`\x1b[90m[${new Date().toISOString()}] ${req.method} ${req.url}\x1b[0m`);
  next();
});

// Mounting API Endpoints
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// Base Check Route
app.get('/', (req, res) => {
  res.json({ message: 'TaskFlow API Server is running smoothly.' });
});

// 404 Route Not Found Handler
app.use((req, res, next) => {
  res.status(404).json({ message: `API route not found: ${req.method} ${req.originalUrl}` });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('\x1b[31m[Global Server Error]:\x1b[0m', err.stack);
  
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    message: err.message || 'An internal server error occurred',
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`\n\x1b[32;1m========================================\x1b[0m`);
  console.log(`\x1b[32;1m  TASKFLOW SERVER RUNNING ON PORT ${PORT}\x1b[0m`);
  console.log(`\x1b[32;1m  Environment: ${process.env.NODE_ENV || 'development'}\x1b[0m`);
  console.log(`\x1b[32;1m========================================\x1b[0m\n`);
});
