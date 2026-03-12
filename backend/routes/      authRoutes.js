const express = require("express");
const router = express.Router();

router.post("/login", (req, res) => {

  const { email, password } = req.body;

  if (email && password) {
    res.json({
      message: "Login successful",
      user: { email }
    });
  } else {
    res.status(400).json({ message: "Invalid credentials" });
  }

});

router.post("/signup", (req, res) => {

  const { email, password } = req.body;

  res.json({
    message: "User registered successfully",
    user: { email }
  });

});

module.exports = router;