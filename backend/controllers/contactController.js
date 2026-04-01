const Contact = require("../models/contactModel");

exports.createContact = async (req, res) => {
  try {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ error: "Name, email, and message are required." });
    }

    const contact = new Contact({ name, email, message });
    await contact.save();

    return res.status(201).json({ message: "Contact submitted.", contact });
  } catch (error) {
    return res.status(500).json({ error: "Failed to submit contact.", details: error.message });
  }
};

exports.getAllContacts = async (_req, res) => {
  try {
    const contacts = await Contact.find().sort({ submissionDate: -1 });
    return res.json(contacts);
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch contacts.", details: error.message });
  }
};