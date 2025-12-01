const express = require("express");
const { proteced, adminOnly } = require("../middleware/authMid");

const borrowController = require("../controllers/borrowController");

const router = express.Router();

router.post("/", proteced, borrowController.borrowBook);
router.get("/", proteced, borrowController.getBorrowRecords);
router.get("/active", proteced, borrowController.getActiveBorrows);
router.patch("/:id/return", proteced, borrowController.returnBook);
router.get("/overdue", proteced, adminOnly, borrowController.getOverdueBorrows);
router.get("/history/:userId", proteced, borrowController.getBorrowHistory);

module.exports = router;
