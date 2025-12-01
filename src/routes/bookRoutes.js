const express = require("express");
const { proteced, adminOnly } = require("../middleware/authMid");
const bookController = require("../controllers/BooksControllers");
 
const Router = express.Router();

Router.post("/", proteced, adminOnly,bookController.addBook);
Router.get("/", bookController.getBooks);
Router.get("/search", bookController.searchBooks);
Router.get("/:id", bookController.getBookById);
Router.put("/:id", proteced, adminOnly, bookController.updateBook);
Router.delete("/:id", proteced, adminOnly, bookController.deleteBook);
Router.patch("/:id/stock", proteced, adminOnly, bookController.updateStock);

module.exports = Router;

