const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const dotenv = require('dotenv');
const requestLogger = require('./middleware/logger');
const bookRoutes = require('./routes/books');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ─────────────────────────────────────────────
// Middleware
// ─────────────────────────────────────────────
app.use(bodyParser.json());                    // Parse JSON request bodies
app.use(bodyParser.urlencoded({ extended: true }));
app.use(requestLogger);                        // Log all requests

// ─────────────────────────────────────────────
// Routes
// ─────────────────────────────────────────────
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Welcome to Online Bookstore Management API',
    endpoints: {
      getAllBooks:    'GET    /api/books',
      getBook:       'GET    /api/books/:id',
      addBook:       'POST   /api/books',
      updateBook:    'PUT    /api/books/:id',
      deleteBook:    'DELETE /api/books/:id',
      searchBooks:   'GET    /api/books?author=xyz&genre=abc',
      pagination:    'GET    /api/books?page=1&limit=10',
    },
  });
});

app.use('/api/books', bookRoutes);

// ─────────────────────────────────────────────
// Global Error Handler – invalid routes
// ─────────────────────────────────────────────
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// ─────────────────────────────────────────────
// Global Error Handler – server/database errors
// ─────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Server Error:', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

// ─────────────────────────────────────────────
// Connect to MongoDB and Start Server
// ─────────────────────────────────────────────
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB successfully');
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  });
