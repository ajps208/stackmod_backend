const Book = require("../models/Bookschema");

// 📌 Add New Book (Admin)
const addBook = async (req, res) => {
  try {
    const newBook = await Book.create({
      ...req.body,
      addedBy: req.user._id,
    });

    res.status(201).json({
      message: "Book added successfully",
      book: newBook,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// Get All Books (Pagination + Filters)
const getBooks = async (req, res) => {
  try {
    const { category, search, page = 1, limit = 10 } = req.query;

    const query = {};

    if (category) query.category = category;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { author: { $regex: search, $options: "i" } },
      ];
    }

    const skip = (page - 1) * limit;

    const books = await Book.find(query)
      .skip(skip)
      .limit(Number(limit));

    const total = await Book.countDocuments(query);

    res.status(200).json({
      total,
      page: Number(page),
      limit: Number(limit),
      books,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// Get Single Book Details
const getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) return res.status(404).json({ message: "Book not found" });

    const status = book.availableCopies > 0 ? "available" : "unavailable";

    res.status(200).json({ book, status });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// Update Book Details (Admin Only)
const updateBook = async (req, res) => {
  try {
    const updatedBook = await Book.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!updatedBook)
      return res.status(404).json({ message: "Book not found" });

    res.status(200).json({
      message: "Book updated successfully",
      book: updatedBook,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// Delete Book (Admin Only)
const deleteBook = async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);

    if (!book)
      return res.status(404).json({ message: "Book not found" });

    res.status(200).json({ message: "Book deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// Search books by title, author, ISBN
const searchBooks = async (req, res) => {
  try {
    const { q } = req.query;
    const books = await Book.find({
      $or: [
        { title: { $regex: q, $options: "i" } },
        { author: { $regex: q, $options: "i" } },
        { isbn: { $regex: q, $options: "i" } },
      ],
    });

    res.status(200).json({ books });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// Update Book Stock (Admin)
const updateStock = async (req, res) => {
  try {
    const { quantity } = req.body;
    const book = await Book.findById(req.params.id);

    if (!book)
      return res.status(404).json({ message: "Book not found" });

    book.totalCopies = quantity;
    book.availableCopies = quantity; 

    await book.save();

    res.status(200).json({
      message: "Stock updated",
      book,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

module.exports = {
  addBook,
  getBooks,
  getBookById,
  updateBook,
  deleteBook,
  searchBooks,
  updateStock,
};
