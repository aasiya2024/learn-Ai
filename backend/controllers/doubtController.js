const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "AIzaSyDIkGZ-Hm0TtorOf27vORpO7qH-R7-q4sI");

exports.answerDoubt = async (req, res) => {
  try {
    const { question } = req.body;

    if (!question) {
      return res.status(400).json({ error: "Question is required" });
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash"
    });

    const prompt = `Generate 5 multiple choice questions about "${question}" to test understanding.

IMPORTANT: Return ONLY a valid JSON object with questions array, no markdown, no explanations, no extra text.

Format:
{
  "questions": [
    {
      "question": "Your question here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0,
      "explanation": "Brief explanation of the correct answer"
    }
  ]
}

Rules:
- Generate exactly 5 questions
- Each question must have exactly 4 options
- correctAnswer is the index (0-3) of the correct option
- Include a brief explanation for each answer
- Make questions clear and educational
- Return ONLY the JSON object, nothing else`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();

    console.log("Raw AI Response:", text);

    // Try to parse JSON from response
    let quizData;
    try {
      // Remove markdown code blocks if present
      let cleanText = text.trim();
      if (cleanText.startsWith('```json')) {
        cleanText = cleanText.replace(/```json\n?/g, '').replace(/```\n?/g, '');
      } else if (cleanText.startsWith('```')) {
        cleanText = cleanText.replace(/```\n?/g, '');
      }
      cleanText = cleanText.trim();

      quizData = JSON.parse(cleanText);

      // Validate structure
      if (!quizData.questions || !Array.isArray(quizData.questions)) {
        throw new Error("Invalid quiz structure");
      }

      // Validate each question
      quizData.questions.forEach((q, index) => {
        if (!q.question || !Array.isArray(q.options) || q.options.length !== 4 || 
            typeof q.correctAnswer !== 'number' || q.correctAnswer < 0 || q.correctAnswer > 3) {
          throw new Error(`Invalid question structure at index ${index}`);
        }
      });

      res.json(quizData);

    } catch (parseError) {
      console.error("JSON Parse Error:", parseError);
      console.error("Clean text:", text);
      res.status(500).json({
        error: "Failed to generate valid quiz questions",
        details: parseError.message
      });
    }

  } catch (error) {
    console.log("AI ERROR:", error.message);
    console.log("Full error:", error);
    res.status(500).json({
      error: "Failed to get answer. Please check API key or try again.",
      details: error.message
    });
  }
};
