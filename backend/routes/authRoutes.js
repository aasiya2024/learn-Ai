const express = require("express");

const router = express.Router();
const {
  registerUser,
  loginUser,
  getUserProfile,
  googleAuth,
} = require("../controllers/authController");

router.post("/signup", registerUser);
router.post("/login", loginUser);
router.post("/google", googleAuth);
router.get("/profile", getUserProfile);

module.exports = router;