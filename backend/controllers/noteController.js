const Note = require("../models/noteModel");

exports.createNote = async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({ error: "Title and content are required." });
    }

    const note = new Note({ title, content });
    await note.save();

    return res.status(201).json({ message: "Note saved.", note });
  } catch (error) {
    return res.status(500).json({ error: "Failed to save note.", details: error.message });
  }
};

exports.getAllNotes = async (_req, res) => {
  try {
    const notes = await Note.find().sort({ createdAt: -1 });
    return res.json(notes);
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch notes.", details: error.message });
  }
};