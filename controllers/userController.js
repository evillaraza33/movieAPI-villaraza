const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// ✅ Register → POST /users/register
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body; // ✅ ADD "name" HERE
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: "Email already registered" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // ✅ INCLUDE NAME WHEN CREATING USER
    const newUser = await User.create({
      name,        // ✅ SAVE NAME!
      email,
      password: hashedPassword
    });

    return res.status(201).json({
      message: "User registered successfully",
      user: {
        _id: newUser._id,
        name: newUser.name,  // ✅ RETURN NAME IN RESPONSE
        email: newUser.email,
        isAdmin: newUser.isAdmin
      }
    });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

// ✅ Login → POST /users/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.status(200).json({ access: token });

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

const getDetails = async (req, res) => {
  try {
    res.status(200).json({
      user: {
        _id: req.user._id,
        name: req.user.name,      // ✅ ADD THIS LINE — returns the user's name!
        email: req.user.email,
        isAdmin: req.user.isAdmin
      }
    });
  } catch (err) {
    res.status(500).json({
      error: "Failed to get user details"
    });
  }
};

// ✅ Update User Profile → PUT /users/updateProfile
const updateProfile = async (req, res) => {
  try {
    const userId = req.params.userId;
    const { name, email, password } = req.body;

    // ✅ Security: Regular users can ONLY update THEIR OWN profile
    if (req.user._id.toString() !== userId && !req.user.isAdmin) {
      return res.status(403).json({ error: "Not authorized to edit this profile" });
    }

    // Build update object — only include fields that were sent
    const updates = {};
    if (name) updates.name = name;
    if (email) updates.email = email;
    if (password) updates.password = await bcrypt.hash(password, 10); // Hash password if changed

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      updates,
      { new: true, runValidators: true }
    ).select("-password"); // Don't send password back

    if (!updatedUser) {
      return res.status(404).json({ error: "User not found" });
    }

    res.status(200).json({ 
      message: "Profile updated successfully", 
      user: updatedUser 
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

module.exports = { register, login, getDetails, updateProfile};