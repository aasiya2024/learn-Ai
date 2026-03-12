const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "AIzaSyDIkGZ-Hm0TtorOf27vORpO7qH-R7-q4sI");

exports.generateQuiz = async (req, res) => {
  try {
    const { topic, difficulty, numQuestions } = req.body;

    if (!topic) {
      return res.status(400).json({ error: "Topic is required" });
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash"
    });

    const questionCount = numQuestions || 10;
    const level = difficulty || 'medium';

    const prompt = `Generate exactly ${questionCount} multiple choice questions about "${topic}" at ${level} difficulty level.

IMPORTANT: Return ONLY a valid JSON array, no markdown, no explanations, no extra text.

Format:
[
  {
    "question": "Your question here?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": 0
  }
]

Rules:
- Each question must have exactly 4 options
- correctAnswer is the index (0-3) of the correct option
- Make questions clear and educational
- Ensure answers are unambiguous
- Return ONLY the JSON array, nothing else`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    console.log("Raw AI Response:", text);

    // Try to parse JSON from response
    let questions;
    try {
      // Remove markdown code blocks if present
      let cleanText = text.trim();
      cleanText = cleanText.replace(/```json\n?/g, '');
      cleanText = cleanText.replace(/```\n?/g, '');
      cleanText = cleanText.trim();

      questions = JSON.parse(cleanText);

      // Validate the structure
      if (!Array.isArray(questions)) {
        throw new Error("Response is not an array");
      }

      // Validate each question
      questions = questions.map((q, index) => {
        if (!q.question || !Array.isArray(q.options) || typeof q.correctAnswer !== 'number') {
          throw new Error(`Invalid question structure at index ${index}`);
        }
        return {
          question: q.question,
          options: q.options,
          correctAnswer: q.correctAnswer
        };
      });

    } catch (parseError) {
      console.error("Parse Error:", parseError.message);
      return res.status(500).json({
        error: "Failed to parse quiz questions. Please try again.",
        details: parseError.message
      });
    }

    res.json({
      questions: questions,
      topic: topic,
      difficulty: level,
      totalQuestions: questions.length
    });

  } catch (error) {
    console.error("AI ERROR:", error.message);
    res.status(500).json({
      error: "Failed to generate quiz. Please check API key or try again.",
      details: error.message
    });
  }
};
