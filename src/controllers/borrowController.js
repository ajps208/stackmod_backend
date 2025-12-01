const Borrow = require("../models/BorrowSchema");
const Book = require("../models/Bookschema");
const User = require("../models/User");

const BORROW_DAYS = 14;
const FINE_PER_DAY = 1;

//  if user has overdue books
const hasOverdueBooks = async (userId) => {
  const overdue = await Borrow.findOne({
    user: userId,
    status: "overdue",
  });
  return !!overdue;
};

// POST /api/borrows - Borrow a book
const borrowBook = async (req, res) => {
  try {
    const userId = req.user._id;
    const { bookId } = req.body;

    const user = await User.findById(userId);
    const book = await Book.findById(bookId);

    if (!book) return res.status(404).json({ message: "Book not found" });

    if (book.availableCopies <= 0)
      return res.status(400).json({ message: "Book unavailable" });

    const activeBorrows = await Borrow.countDocuments({
      user: userId,
      status: "borrowed",
    });

    if (activeBorrows >= user.maxBooksAllowed)
      return res.status(400).json({ message: "Max borrow limit reached" });

    if (await hasOverdueBooks(userId))
      return res.status(400).json({ message: "You have overdue books! Return them first" });

    const alreadyBorrowed = await Borrow.findOne({
      user: userId,
      book: bookId,
      status: "borrowed"
    });
    if (alreadyBorrowed)
      return res.status(400).json({ message: "You already borrowed this book" });

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + BORROW_DAYS);

    const borrowRecord = await Borrow.create({
      book: bookId,
      user: userId,
      dueDate,
    });

    book.availableCopies -= 1;
    await book.save();

    res.status(201).json({
      message: "Book borrowed successfully",
      borrowRecord,
    });

  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// PATCH /api/borrows/:id/return - Return a book
const returnBook = async (req, res) => {
  try {
    const borrowId = req.params.id;
    const borrowRecord = await Borrow.findById(borrowId).populate("book");

    if (!borrowRecord || borrowRecord.status !== "borrowed")
      return res.status(400).json({ message: "Invalid borrow record" });

    borrowRecord.returnDate = new Date();

    if (borrowRecord.returnDate > borrowRecord.dueDate) {
      const diffDays = Math.ceil(
        (borrowRecord.returnDate - borrowRecord.dueDate) / (1000 * 60 * 60 * 24)
      );

      borrowRecord.fine = diffDays * FINE_PER_DAY;
      borrowRecord.status = "overdue";
    } else {
      borrowRecord.status = "returned";
    }

    await borrowRecord.save();

    borrowRecord.book.availableCopies += 1;
    await borrowRecord.book.save();

    res.status(200).json({
      message: "Book returned",
      borrowRecord,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// GET /api/borrows 
const getBorrowRecords = async (req, res) => {
  try {
    let query = {};
    if (req.user.role !== "admin") query.user = req.user._id;

    const borrows = await Borrow.find(query)
      .populate("book user");

    res.status(200).json(borrows);
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

//GET /api/borrows/active - Current user’s active borrows
const getActiveBorrows = async (req, res) => {
  try {
    const borrows = await Borrow.find({
      user: req.user._id,
      status: "borrowed"
    }).populate("book");

    res.status(200).json(borrows);
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// GET /api/borrows/overdue - Admin only
const getOverdueBorrows = async (req, res) => {
  try {
    const overdue = await Borrow.find({ status: "overdue" })
      .populate("book user");

    res.status(200).json(overdue);
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// GET /api/borrows/history/:userId
const getBorrowHistory = async (req, res) => {
  try {
    const borrows = await Borrow.find({
      user: req.params.userId,
    }).sort({ borrowDate: -1 }).populate("book");

    res.status(200).json(borrows);
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

module.exports = {
  borrowBook,
  returnBook,
  getBorrowRecords,
  getActiveBorrows,
  getOverdueBorrows,
  getBorrowHistory
};
