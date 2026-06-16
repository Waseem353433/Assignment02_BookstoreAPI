const express = require('express');
const router = express.Router();
const Book = require('../models/Book');

// ─────────────────────────────────────────────
// GET /api/books
// Get all books with optional search & pagination
// Query params: author, genre, page, limit
// ─────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { author, genre, page = 1, limit = 10 } = req.query;

    // Build filter object for search
    const filter = {};
    if (author) filter.author = { $regex: author, $options: 'i' }; // case-insensitive
    if (genre)  filter.genre  = { $regex: genre,  $options: 'i' };

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Book.countDocuments(filter);
    const books = await Book.find(filter).skip(skip).limit(parseInt(limit));

    res.status(200).json({
      success: true,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      count: books.length,
      data: books,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─────────────────────────────────────────────
// GET /api/books/:id
// Get a single book by ID
// ─────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }
    res.status(200).json({ success: true, data: book });
  } catch (error) {
    // Handle invalid ObjectId format
    if (error.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid book ID format' });
    }
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─────────────────────────────────────────────
// POST /api/books
// Add a new book
// ─────────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const { title, author, genre, price, publishedDate, inStock } = req.body;

    // Manual validation for required fields
    if (!title || !author || price === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Required fields missing: title, author, and price are required',
      });
    }

    const book = new Book({ title, author, genre, price, publishedDate, inStock });
    const savedBook = await book.save();
    res.status(201).json({ success: true, message: 'Book added successfully', data: savedBook });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─────────────────────────────────────────────
// PUT /api/books/:id
// Update an existing book by ID
// ─────────────────────────────────────────────
router.put('/:id', async (req, res) => {
  try {
    const { title, author, genre, price, publishedDate, inStock } = req.body;

    // Validate required fields if provided
    if (title === '' || author === '' || price === null) {
      return res.status(400).json({
        success: false,
        message: 'title, author, and price cannot be empty',
      });
    }

    const updatedBook = await Book.findByIdAndUpdate(
      req.params.id,
      { title, author, genre, price, publishedDate, inStock },
      { new: true, runValidators: true } // return updated doc & run schema validators
    );

    if (!updatedBook) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }

    res.status(200).json({ success: true, message: 'Book updated successfully', data: updatedBook });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid book ID format' });
    }
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─────────────────────────────────────────────
// DELETE /api/books/:id
// Delete a book by ID
// ─────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const deletedBook = await Book.findByIdAndDelete(req.params.id);
    if (!deletedBook) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }
    res.status(200).json({ success: true, message: 'Book deleted successfully', data: deletedBook });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid book ID format' });
    }
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
