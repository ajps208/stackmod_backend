const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Borrow = require("../models/BorrowSchema");

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "1d" });
};

// signup
const signup = async (req, res) => {
  try {
    console.log("inside signup");

    const { name, email, password, phone, address, role } = req.body;

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Please enter all required fields" });
    }

    const normalizedEmail = email.toLowerCase();

    const existEmail = await User.findOne({ email: normalizedEmail });
    if (existEmail) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      phone: phone || "",
      address: address || "",
      role: role === "admin" ? "admin" : "user",
    });

    const token = generateToken(newUser._id);

    const { password: _, ...userWithoutPassword } = newUser.toObject();

    return res.status(201).json({
      message: "Signup successful",
      user: userWithoutPassword,
      token,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error", error });
  }
};

// login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Please enter all details" });
    }

    const normalizedEmail = email.toLowerCase();
    const userData = await User.findOne({ email: normalizedEmail });

    if (!userData) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const isPasswordMatch = await bcrypt.compare(password, userData.password);
    if (!isPasswordMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    if (!userData.isActive) {
      return res.status(403).json({ message: "Your account is deactivated" });
    }

    const token = generateToken(userData._id);

    const { password: _, ...userWithoutPassword } = userData.toObject();

    return res.status(200).json({
      message: "Login successful",
      user: userWithoutPassword,
      token,
    });
  } catch (error) {
    console.log(error, "error login");
    res.status(500).json({ message: "Server error", error });
  }
};

// GET /users/profile
const getProfile = async (req, res) => {
  console.log("inside getprofile");

  res.status(200).json(req.user);
};

// PUT /users/profile
const updateProfile = async (req, res) => {
  try {
    const { name, phone, address } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { name, phone, address },
      { new: true }
    ).select("-password");

    res.status(200).json({
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// GET /users/:id/stats
const getUserStats = async (req, res) => {
  try {
    const userId = req.params.id;

    // Total books ever borrowed
    const totalBorrowed = await Borrow.countDocuments({ user: userId });

    // Fetch borrow history sorted by latest date
    const borrowHistory = await Borrow.find({ user: userId }).sort({
      borrowDate: -1,
    });

    // Calculate reading streak
    let readingStreak = 0;
    let previousDate = null;

    borrowHistory.forEach((record) => {
      const currentDate = new Date(record.borrowDate);

      if (!previousDate) {
        readingStreak = 1;
      } else {
        const diffDays = Math.floor(
          (previousDate - currentDate) / (1000 * 60 * 60 * 24)
        );

        if (diffDays === 1) {
          readingStreak++;
        } else {
          return;
        }
      }

      previousDate = currentDate;
    });

    res.status(200).json({
      userId,
      totalBorrowed,
      readingStreak,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

module.exports = { signup, login, getProfile, updateProfile, getUserStats };
