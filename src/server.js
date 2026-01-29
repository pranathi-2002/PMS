// server.js
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');

// Routes
const employeeRoutes = require('./routes/employeeRoutes');
const selfReviewRoutes = require('./routes/selfReviewRoutes');
const managerReviewRoutes = require('./routes/managerReviewRoutes');

// Error handler middleware
const errorHandler = require('./middleware/errorHandler');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors()); // Enable CORS for frontend on different port
app.use(express.json()); // Parse JSON request body
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/employees', employeeRoutes);
app.use('/self-reviews', selfReviewRoutes);
app.use('/manager-reviews', managerReviewRoutes);

// Health check route
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Performance Management System API is running' });
});

// Error handling middleware
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

module.exports = app;
