const Progress = require("../models/progressModel");

exports.createProgress = async (req, res) => {
  try {
    const { studentName, courseName, completionPercentage } = req.body;

    if (!studentName || !courseName || completionPercentage === undefined) {
      return res.status(400).json({ error: "studentName, courseName, and completionPercentage are required." });
    }

    const progress = new Progress({
      studentName,
      courseName,
      completionPercentage,
      lastUpdated: new Date(),
    });
    await progress.save();

    return res.status(201).json({ message: "Progress added.", progress });
  } catch (error) {
    return res.status(500).json({ error: "Failed to save progress.", details: error.message });
  }
};

exports.getAllProgress = async (_req, res) => {
  try {
    const progressList = await Progress.find().sort({ lastUpdated: -1 });
    return res.json(progressList);
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch progress.", details: error.message });
  }
};