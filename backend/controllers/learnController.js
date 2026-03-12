const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "AIzaSyDIkGZ-Hm0TtorOf27vORpO7qH-R7-q4sI");

exports.explainTopic = async (req, res) => {

  try {

    const { topic, level, language } = req.body;

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash"
    });

    const prompt = `Explain ${topic} in ${language} language for ${level} level students. Provide a clear and concise explanation.`;

    const result = await model.generateContent(prompt);

    const response = result.response;

    let text = response.text();

    // Remove markdown formatting
    text = text.replace(/\*\*/g, '');
    text = text.replace(/##/g, '');
    text = text.replace(/\*/g, '');
    text = text.replace(/_/g, '');

    res.json({
      explanation: text
    });

  } catch (error) {

    console.log("AI ERROR:", error.message);
    console.log("Full error:", error);

    res.status(500).json({
      error: "Failed to generate explanation. Please check API key or try again.",
      details: error.message
    });

  }

};