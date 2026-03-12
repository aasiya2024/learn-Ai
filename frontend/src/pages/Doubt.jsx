import { useState } from "react";
import axios from "axios";
import "./Doubt.css";

function Doubt() {
  const [question, setQuestion] = useState("");
  const [quizData, setQuizData] = useState(null);
  const [userAnswers, setUserAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const getAnswer = async () => {
    if (!question.trim()) {
      setError("Please enter a question");
      return;
    }

    setLoading(true);
    setError("");
    setQuizData(null);
    setUserAnswers({});
    setShowResults(false);

    try {
      const res = await axios.post(
        "http://localhost:3000/api/doubt",
        { question }
      );
      setQuizData(res.data);
    } catch (err) {
      console.error("Error:", err);
      setError(err.response?.data?.error || "Failed to get answer. Please try again.");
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
    if (quizData && quizData.questions) {
      quizData.questions.forEach((q, index) => {
        if (userAnswers[index] === q.correctAnswer) {
          correct++;
        }
      });
    }
    return correct;
  };

  const getPercentage = () => {
    if (!quizData || !quizData.questions) return 0;
    return Math.round((calculateScore() / quizData.questions.length) * 100);
  };

  const submitQuiz = () => {
    setShowResults(true);
  };

  const resetQuiz = () => {
    setQuestion("");
    setQuizData(null);
    setUserAnswers({});
    setShowResults(false);
    setError("");
  };

  const renderMotivation = () => {
    const percentage = getPercentage();
    
    if (percentage >= 80) {
      return (
        <div className="motivation excellent">
          <div className="celebration">🎉 🌟 🎊</div>
          <h3>Excellent Work!</h3>
          <p>Outstanding performance! You've mastered this topic. Keep up the amazing work!</p>
          <div className="celebration">🏆 ✨ 🎯</div>
        </div>
      );
    } else if (percentage >= 60) {
      return (
        <div className="motivation good">
          <div className="celebration">👍 ⭐ 💪</div>
          <h3>Good Job!</h3>
          <p>Nice effort! You're on the right track. Keep practicing to improve further!</p>
        </div>
      );
    } else if (percentage >= 40) {
      return (
        <div className="motivation average">
          <div className="celebration">📚 💡 ✍️</div>
          <h3>Keep Going!</h3>
          <p>You're making progress! Review the concepts and try again. Every mistake is a learning opportunity!</p>
        </div>
      );
    } else {
      return (
        <div className="motivation needs-work">
          <div className="celebration">📖 🎓 💪</div>
          <h3>Don't Give Up!</h3>
          <p>Learning takes time and practice. Review the material carefully, take notes, and try again. You can do this! 💪</p>
          <p className="study-tip">💡 Tip: Break down complex topics into smaller parts and study them one by one.</p>
        </div>
      );
    }
  };

  return (
    <div className="doubt-container">
      <h2>❓ Ask Your Doubt</h2>

      {error && <div className="error-message">{error}</div>}

      {!quizData ? (
        <>
          <textarea
            placeholder="Write your question or topic here..."
            onChange={(e) => setQuestion(e.target.value)}
            value={question}
            disabled={loading}
            rows={4}
          />

          <button onClick={getAnswer} disabled={loading} className="get-answer-btn">
            {loading ? "Getting Questions..." : "Get Quiz Questions"}
          </button>
        </>
      ) : (
        <div className="quiz-section">
          <div className="quiz-header">
            <h3>📝 Quiz on: {question}</h3>
            {quizData.questions && (
              <p className="quiz-info">{quizData.questions.length} Questions</p>
            )}
          </div>

          {quizData.questions && quizData.questions.map((q, qIndex) => (
            <div key={qIndex} className="question-card">
              <h4>Question {qIndex + 1}</h4>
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
                      } ${showIncorrect ? "incorrect" : ""} ${!showResults ? "clickable" : "disabled"}`}
                      onClick={() => handleAnswerSelect(qIndex, oIndex)}
                      style={{ cursor: showResults ? 'default' : 'pointer' }}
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
                  <strong>💡 Explanation:</strong> {q.explanation}
                </div>
              )}
            </div>
          ))}

          {!showResults ? (
            <div className="quiz-actions">
              <button
                className="submit-btn"
                onClick={submitQuiz}
                disabled={quizData.questions && Object.keys(userAnswers).length !== quizData.questions.length}
              >
                Submit Quiz ({Object.keys(userAnswers).length}/{quizData.questions ? quizData.questions.length : 0} answered)
              </button>
            </div>
          ) : (
            <div className="results-section">
              <div className={`score-card ${getPercentage() >= 80 ? 'excellent' : getPercentage() >= 60 ? 'good' : getPercentage() >= 40 ? 'average' : 'needs-work'}`}>
                <h2>📊 Your Results</h2>
                <div className="score-display">
                  <span className="score-number">{calculateScore()}</span>
                  <span className="score-total">/ {quizData.questions ? quizData.questions.length : 0}</span>
                </div>
                <div className="percentage-display">
                  <div className="percentage-circle">
                    <span className="percentage-number">{getPercentage()}%</span>
                  </div>
                </div>
              </div>

              {renderMotivation()}

              <button className="reset-btn" onClick={resetQuiz}>
                Ask Another Question
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Doubt;