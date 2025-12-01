const jwt = require("jsonwebtoken");
const User = require("../models/User");

const proteced = async (req, res, next) => {
  // console.log(req.headers.authorization?.split(" "));

  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Not authorized" });
  try {
    const decode = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decode.id).select("-password");
    next();
  } catch (error) {
    res.status(401).json({ message: "Token failed" });
  }
};

const adminOnly = (req, res, next) => {
  if (req.user.role !== "admin")
    return res.status(401).json({ message: "admin restricted " });
  next();
};

module.exports = { proteced, adminOnly };
