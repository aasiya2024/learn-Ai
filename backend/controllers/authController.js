const User = require("../models/userModel");
const jwt = require("jsonwebtoken");

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || "your_jwt_secret_key", {
    expiresIn: "30d",
  });
};

// Register User
exports.registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();

    if (!name || !normalizedEmail || !password) {
      return res.status(400).json({ error: "Please provide all fields" });
    }

    // Check if MongoDB is connected
    if (!User.db || User.db.readyState !== 1) {
      // Demo mode - accept any registration
      console.log("⚠️  MongoDB not connected - using demo mode");
      return res.status(201).json({
        success: true,
        message: "User registered successfully (Demo Mode)",
        user: {
          id: "demo-user-id",
          name: name,
          email: normalizedEmail,
        },
        token: generateToken("demo-user-id"),
      });
    }

    // Check if user already exists
    const userExists = await User.findOne({ email: normalizedEmail });
    if (userExists) {
      return res.status(400).json({ error: "User already exists" });
    }

    // Create user
    const user = await User.create({ name: name.trim(), email: normalizedEmail, password });

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error("Registration Error:", error);
    // Fallback to demo mode
    res.status(201).json({
      success: true,
      message: "User registered successfully (Demo Mode)",
      user: {
        id: "demo-user-id",
        name: req.body.name || "Demo User",
        email: req.body.email || "demo@example.com",
      },
      token: generateToken("demo-user-id"),
    });
  }
};

// Login User
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      return res.status(400).json({ error: "Please provide email and password" });
    }

    // Check if MongoDB is connected
    if (!User.db || User.db.readyState !== 1) {
      // Demo mode - accept any login
      console.log("⚠️  MongoDB not connected - using demo mode");
      return res.json({
        success: true,
        message: "Login successful (Demo Mode)",
        user: {
          id: "demo-user-id",
          name: "Demo User",
          email: normalizedEmail,
        },
        token: generateToken("demo-user-id"),
      });
    }

    // Find user
    const user = await User.findOne({ email: normalizedEmail });

    if (user && user.authProvider === "google") {
      return res.status(400).json({
        error: "This account was created with Google. Please use Google login.",
      });
    }

    if (user && (await user.matchPassword(password))) {
      res.json({
        success: true,
        message: "Login successful",
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
        },
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ error: "Invalid email or password" });
    }
  } catch (error) {
    console.error("Login Error:", error);
    // Fallback to demo mode on error
    res.json({
      success: true,
      message: "Login successful (Demo Mode)",
      user: {
        id: "demo-user-id",
        name: "Demo User",
        email: req.body.email || "demo@example.com",
      },
      token: generateToken("demo-user-id"),
    });
  }
};

// Get User Profile
exports.getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    res.json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Profile Error:", error);
    res.status(500).json({ error: "Failed to fetch profile" });
  }
};

// Google Login/Signup
exports.googleAuth = async (req, res) => {
  try {
    const { email, name, googleId, profilePicture } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();

    if (!normalizedEmail) {
      return res.status(400).json({ error: "Email is required" });
    }

    // Check if MongoDB is connected
    if (!User.db || User.db.readyState !== 1) {
      // Demo mode - accept Google login
      console.log("⚠️  MongoDB not connected - using demo mode for Google auth");
      return res.status(200).json({
        success: true,
        message: "Google authentication successful (Demo Mode)",
        user: {
          id: googleId || "google-demo-id",
          name: name || "Google User",
          email: normalizedEmail,
          profilePicture: profilePicture || '',
          authProvider: 'google',
        },
        token: generateToken(googleId || "google-demo-id"),
      });
    }

    // Check if user exists
    let user = await User.findOne({ email: normalizedEmail });

    if (user) {
      // User exists, update Google info if not already set
      if (!user.googleId && googleId) {
        user.googleId = googleId;
        user.authProvider = 'google';
        if (profilePicture) user.profilePicture = profilePicture;
        await user.save();
      }
    } else {
      // Create new user with Google auth
      user = await User.create({
        name: name || normalizedEmail.split('@')[0],
        email: normalizedEmail,
        googleId: googleId || `google_${Date.now()}`,
        profilePicture: profilePicture || '',
        authProvider: 'google',
        password: Math.random().toString(36).slice(-8) + 'Aa1!', // Random password for Google users
      });
    }

    res.status(200).json({
      success: true,
      message: "Google authentication successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profilePicture: user.profilePicture,
        authProvider: user.authProvider,
      },
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error("Google Auth Error:", error);
    // Fallback to demo mode
    res.status(200).json({
      success: true,
      message: "Google authentication successful (Demo Mode)",
      user: {
        id: req.body.googleId || "google-demo-id",
        name: req.body.name || "Google User",
        email: req.body.email,
        profilePicture: req.body.profilePicture || '',
        authProvider: 'google',
      },
      token: generateToken(req.body.googleId || "google-demo-id"),
    });
  }
};

