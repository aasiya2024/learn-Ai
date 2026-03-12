import { useState } from "react";
import axios from "axios";
import "./Quiz.css";

function Quiz() {
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState("medium");
  const [numQuestions, setNumQuestions] = useState(10);
  const [questions, setQuestions] = useState([]);
  const [userAnswers, setUserAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generateQuiz = async () => {
    if (!topic.trim()) {
      setError("Please enter a topic");
      return;
    }

    setLoading(true);
    setError("");
    setShowResults(false);
    setUserAnswers({});

    try {
      const response = await axios.post("http://localhost:3000/api/quiz", {
        topic,
        difficulty,
        numQuestions
      });

      if (response.data.questions) {
        setQuestions(response.data.questions);
      }
    } catch (err) {
      setError(err.response?.data?.error || "Failed to generate quiz");
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSelect = (questionIndex, optionIndex) => {
    if (showResults) return;
    
    setUserAnswers({
      ...userAnswers,
      [questionIndex]: optionIndex
    });
  };

  const calculateScore = () => {
    let correct = 0;
    questions.forEach((q, index) => {
      if (userAnswers[index] === q.correctAnswer) {
        correct++;
      }
    });
    return correct;
  };

  const submitQuiz = () => {
    setShowResults(true);
  };

  const resetQuiz = () => {
    setTopic("");
    setQuestions([]);
    setUserAnswers({});
    setShowResults(false);
    setError("");
  };

  return (
    <div className="quiz-container">
      <h1>📝 Quiz Generator</h1>

      {questions.length === 0 ? (
        <div className="quiz-form">
          <input
            type="text"
            placeholder="Enter topic (e.g., JavaScript, Python, React)"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            disabled={loading}
          />

          <div className="quiz-options">
            <div className="option-group">
              <label>Difficulty:</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                disabled={loading}
              >
                <option value="beginner">Beginner</option>
                <option value="medium">Medium</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>

            <div className="option-group">
              <label>Number of Questions:</label>
              <select
                value={numQuestions}
                onChange={(e) => setNumQuestions(Number(e.target.value))}
                disabled={loading}
              >
                <option value={5}>5 Questions</option>
                <option value={10}>10 Questions</option>
                <option value={15}>15 Questions</option>
                <option value={20}>20 Questions</option>
              </select>
            </div>
          </div>

          {error && <div className="error-message">{error}</div>}

          <button
            className="generate-btn"
            onClick={generateQuiz}
            disabled={loading}
          >
            {loading ? "Generating Quiz..." : "Generate Quiz"}
          </button>
        </div>
      ) : (
        <div className="quiz-content">
          <div className="quiz-header">
            <h2>{topic} Quiz</h2>
            <p className="quiz-info">
              {questions.length} Questions • {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} Level
            </p>
          </div>

          <div className="questions-list">
            {questions.map((q, qIndex) => (
              <div key={qIndex} className="question-card">
                <h3>Question {qIndex + 1}</h3>
                <p className="question-text">{q.question}</p>

                <div className="options-list">
                  {q.options.map((option, oIndex) => {
                    const isSelected = userAnswers[qIndex] === oIndex;
                    const isCorrect = oIndex === q.correctAnswer;
                    const showCorrect = showResults && isCorrect;
                    const showIncorrect = showResults && isSelected && !isCorrect;

                    return (
                      <div
                        key={oIndex}
                        className={`option ${isSelected ? "selected" : ""} ${
                          showCorrect ? "correct" : ""
                        } ${showIncorrect ? "incorrect" : ""}`}
                        onClick={() => handleAnswerSelect(qIndex, oIndex)}
                      >
                        <span className="option-letter">
                          {String.fromCharCode(65 + oIndex)}
                        </span>
                        <span className="option-text">{option}</span>
                        {showCorrect && <span className="check-mark">✓</span>}
                        {showIncorrect && <span className="cross-mark">✗</span>}
                      </div>
                    );
                  })}
                </div>

                {showResults && q.explanation && (
                  <div className="explanation">
                    <strong>Explanation:</strong> {q.explanation}
                  </div>
                )}
              </div>
            ))}
          </div>

          {!showResults ? (
            <div className="quiz-actions">
              <button
                className="submit-btn"
                onClick={submitQuiz}
                disabled={Object.keys(userAnswers).length !== questions.length}
              >
                Submit Quiz ({Object.keys(userAnswers).length}/{questions.length} answered)
              </button>
            </div>
          ) : (
            <div className="results-section">
              <div className="score-card">
                <h2>Quiz Results</h2>
                <div className="score-display">
                  <span className="score-number">{calculateScore()}</span>
                  <span className="score-total">/ {questions.length}</span>
                </div>
                <p className="score-percentage">
                  {Math.round((calculateScore() / questions.length) * 100)}%
                </p>
              </div>

              <button className="reset-btn" onClick={resetQuiz}>
                Take Another Quiz
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Quiz;