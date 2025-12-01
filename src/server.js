const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const db = require("./config/db");
const authRoutes = require("./routes/authRoute");
const bookRoutes = require("./routes/bookRoutes");
const borrowRoutes = require("./routes/borrowRoute");

dotenv.config();
db();
const app = express();
app.use(cors());
app.use(express.json());
// Routes
app.use("/auth", authRoutes);
app.use("/books", bookRoutes);
app.use("/borrows", borrowRoutes);
const PORT = process.env.PORT || 5000;

app.get("/", (req, res) => {
  res.send("Welcome to Libary api");
});
app.listen(PORT, () => {
  console.log("Libary Api Server Started");
});
