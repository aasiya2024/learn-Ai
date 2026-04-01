const Feedback = require("../models/feedbackModel");

exports.createFeedback = async (req, res) => {
  try {
    const { studentName, rating, comments } = req.body;

    if (!studentName || !rating || !comments) {
      return res.status(400).json({ error: "All fields are required." });
    }

    const feedback = new Feedback({ studentName, rating, comments });
    await feedback.save();

    return res.status(201).json({ message: "Feedback submitted.", feedback });
  } catch (error) {
    return res.status(500).json({ error: "Failed to save feedback.", details: error.message });
  }
};

exports.getAllFeedback = async (_req, res) => {
  try {
    const feedbackList = await Feedback.find().sort({ createdAt: -1 });
    return res.json(feedbackList);
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch feedback.", details: error.message });
  }
};