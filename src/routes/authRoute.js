const express = require("express");
const authController = require("../controllers/authController");
const { proteced } = require("../middleware/authMid");

const Router = express.Router();

Router.post("/signup", authController.signup);
Router.post("/login", authController.login);
Router.get("/profile", proteced, authController.getProfile);
Router.put("/profile", proteced, authController.updateProfile);
Router.get("/:id/stats", proteced, authController.getUserStats);

module.exports = Router;
