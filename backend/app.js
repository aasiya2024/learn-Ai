require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const learnRoutes = require("./routes/learnRoutes");
const doubtRoutes = require("./routes/doubtRoutes");
const quizRoutes = require("./routes/quizRoutes");
const authRoutes = require("./routes/authRoutes");
const feedbackRoutes = require("./routes/feedbackRoutes");
const contactRoutes = require("./routes/contactRoutes");
const progressRoutes = require("./routes/progressRoutes");
const noteRoutes = require("./routes/noteRoutes");

connectDB();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/learn", learnRoutes);
app.use("/api/doubt", doubtRoutes);
app.use("/api/quiz", quizRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/feedback", feedbackRoutes);
app.use("/api/contacts", contactRoutes);
app.use("/api/progress", progressRoutes);
app.use("/api/notes", noteRoutes);

app.get("/", (_req, res) => {
  res.json({ success: true, message: "AI Study backend is running" });
});

module.exports = app;