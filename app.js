require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');

// Import elements from our self-contained authentication module
const { authRoutes, protect, errorHandler, AppError } = require('./auth');

const app = express();

// Middleware to parse incoming JSON payloads
app.use(express.json());

// Mount authentication routes under /api/auth
app.use('/api/auth', authRoutes);

/**
 * Demo Endpoint: A protected route on the parent application.
 * Demonstrates how the exported 'protect' middleware protects resources.
 */
app.get('/api/protected-route', protect, (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Access granted to protected route! Secure session established.',
    data: {
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email
      }
    }
  });
});

// Handle requests to undefined endpoints
app.all('*', (req, res, next) => {
  next(new AppError(`Cannot find endpoint ${req.originalUrl} on this server.`, 404));
});

// Mount the centralized error handling middleware at the bottom of the Express pipeline
app.use(errorHandler);

// Database Connection Setup
const PORT = process.env.PORT || 5000;
const DB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/express-auth-demo';

mongoose
  .connect(DB_URI)
  .then(() => {
    console.log('MongoDB connection established successfully! 🎉');
    app.listen(PORT, () => {
      console.log(`Server is running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}... 🚀`);
    });
  })
  .catch(err => {
    console.error('Database connection failed! 💥');
    console.error(err.message);
    process.exit(1);
  });
