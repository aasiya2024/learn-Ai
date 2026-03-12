require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const learnRoutes = require("./routes/learnRoutes");
const doubtRoutes = require("./routes/doubtRoutes");
const quizRoutes = require("./routes/quizRoutes");
const authRoutes = require("./routes/authRoutes");

// Connect to MongoDB
connectDB();

const app = express();

app.use(cors());
app.use(express.json());   // ⚠️ यह जरूरी है

app.use("/api/learn", learnRoutes);
app.use("/api/doubt", doubtRoutes);
app.use("/api/quiz", quizRoutes);
app.use("/api/auth", authRoutes);

app.listen(3000, () => {
  console.log("Server running on port 3000");
});