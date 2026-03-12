import { useState, useEffect } from "react";
import axios from "axios";
import "./Learn.css";

function Learn() {
  const [activeTab, setActiveTab] = useState("learn");

  // Learn states
  const [topic, setTopic] = useState("");
  const [level, setLevel] = useState("Beginner");
  const [language, setLanguage] = useState("English");
  const [explanation, setExplanation] = useState("");
  const [learnLoading, setLearnLoading] = useState(false);
  const [learnError, setLearnError] = useState("");

  // Doubt states
  const [question, setQuestion] = useState("");
  const [doubtAnswer, setDoubtAnswer] = useState("");
  const [doubtLoading, setDoubtLoading] = useState(false);
  const [doubtError, setDoubtError] = useState("");

  // History states
  const [learnHistory, setLearnHistory] = useState([]);
  const [doubtHistory, setDoubtHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  // Load history from localStorage on component mount
  useEffect(() => {
    const savedLearnHistory = localStorage.getItem("learnHistory");
    const savedDoubtHistory = localStorage.getItem("doubtHistory");
    
    if (savedLearnHistory) {
      setLearnHistory(JSON.parse(savedLearnHistory));
    }
    if (savedDoubtHistory) {
      setDoubtHistory(JSON.parse(savedDoubtHistory));
    }
  }, []);

  const explainTopic = async () => {
    if (!topic.trim()) {
      setLearnError("Please enter a topic");
      return;
    }

    setLearnLoading(true);
    setLearnError("");
    setExplanation("");

    try {
      const res = await axios.post("http://localhost:3000/api/learn", {
        topic,
        level,
        language
      });

      const result = res.data.explanation;
      setExplanation(result);

      // Save to history
      const historyItem = {
        id: Date.now(),
        topic,
        level,
        language,
        explanation: result,
        timestamp: new Date().toLocaleString()
      };

      const updatedHistory = [historyItem, ...learnHistory].slice(0, 20); // Keep last 20
      setLearnHistory(updatedHistory);
      localStorage.setItem("learnHistory", JSON.stringify(updatedHistory));

    } catch (err) {
      console.error("Error:", err);
      setLearnError(
        err.response?.data?.error || "Failed to get explanation. Please try again."
      );
    } finally {
      setLearnLoading(false);
    }
  };

  const askDoubt = async () => {
    if (!question.trim()) {
      setDoubtError("Please enter your question");
      return;
    }

    setDoubtLoading(true);
    setDoubtError("");
    setDoubtAnswer("");

    try {
      const res = await axios.post("http://localhost:3000/api/doubt", {
        question
      });

      const result = res.data.answer;
      setDoubtAnswer(result);

      // Save to history
      const historyItem = {
        id: Date.now(),
        question,
        answer: result,
        timestamp: new Date().toLocaleString()
      };

      const updatedHistory = [historyItem, ...doubtHistory].slice(0, 20); // Keep last 20
      setDoubtHistory(updatedHistory);
      localStorage.setItem("doubtHistory", JSON.stringify(updatedHistory));

    } catch (err) {
      console.error("Error:", err);
      setDoubtError(
        err.response?.data?.error || "Failed to get answer. Please try again."
      );
    } finally {
      setDoubtLoading(false);
    }
  };

  const handleLearnKeyPress = (e) => {
    if (e.key === "Enter" && !learnLoading) {
      explainTopic();
    }
  };

  const handleDoubtKeyPress = (e) => {
    if (e.key === "Enter" && !doubtLoading) {
      askDoubt();
    }
  };

  const clearLearnHistory = () => {
    setLearnHistory([]);
    localStorage.removeItem("learnHistory");
  };

  const clearDoubtHistory = () => {
    setDoubtHistory([]);
    localStorage.removeItem("doubtHistory");
  };

  const loadHistoryItem = (item, type) => {
    if (type === "learn") {
      setTopic(item.topic);
      setLevel(item.level);
      setLanguage(item.language);
      setExplanation(item.explanation);
      setShowHistory(false);
    } else {
      setQuestion(item.question);
      setDoubtAnswer(item.answer);
      setShowHistory(false);
    }
  };

  return (
    <div className="learn-container">
      <div className="header-with-history">
        <h2>Learn & Ask Doubts</h2>
        <button 
          className="history-toggle-btn"
          onClick={() => setShowHistory(!showHistory)}
        >
          {showHistory ? "Hide History" : "📜 View History"}
        </button>
      </div>

      <div className="tabs">
        <button
          className={`tab-button ${activeTab === "learn" ? "active" : ""}`}
          onClick={() => setActiveTab("learn")}
        >
          📚 Learn Topic
        </button>
        <button
          className={`tab-button ${activeTab === "doubt" ? "active" : ""}`}
          onClick={() => setActiveTab("doubt")}
        >
          ❓ Ask Doubt
        </button>
      </div>

      {showHistory && (
        <div className="history-section">
          <div className="history-tabs">
            <h3>{activeTab === "learn" ? "Learn History" : "Doubt History"}</h3>
            <button 
              className="clear-history-btn"
              onClick={activeTab === "learn" ? clearLearnHistory : clearDoubtHistory}
            >
              Clear History
            </button>
          </div>

          {activeTab === "learn" && (
            <div className="history-list">
              {learnHistory.length === 0 ? (
                <p className="no-history">No learning history yet</p>
              ) : (
                learnHistory.map((item) => (
                  <div 
                    key={item.id} 
                    className="history-item"
                    onClick={() => loadHistoryItem(item, "learn")}
                  >
                    <div className="history-header">
                      <strong>{item.topic}</strong>
                      <span className="history-time">{item.timestamp}</span>
                    </div>
                    <div className="history-meta">
                      Level: {item.level} | Language: {item.language}
                    </div>
                    <p className="history-preview">
                      {item.explanation.substring(0, 100)}...
                    </p>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === "doubt" && (
            <div className="history-list">
              {doubtHistory.length === 0 ? (
                <p className="no-history">No doubt history yet</p>
              ) : (
                doubtHistory.map((item) => (
                  <div 
                    key={item.id} 
                    className="history-item"
                    onClick={() => loadHistoryItem(item, "doubt")}
                  >
                    <div className="history-header">
                      <strong>Q: {item.question.substring(0, 50)}...</strong>
                      <span className="history-time">{item.timestamp}</span>
                    </div>
                    <p className="history-preview">
                      {item.answer.substring(0, 100)}...
                    </p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {activeTab === "learn" && (
        <div className="tab-content">
          <div className="section-header">
            <h3>Learn Any Topic</h3>
            <p>Enter a topic to get a detailed explanation</p>
          </div>

          {learnError && <div className="error-message">{learnError}</div>}

          <input
            type="text"
            placeholder="Enter Topic (e.g., Python, JavaScript, React)"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            onKeyPress={handleLearnKeyPress}
            disabled={learnLoading}
          />

          <div className="select-group">
            <select
              onChange={(e) => setLanguage(e.target.value)}
              disabled={learnLoading}
              value={language}
            >
              <option>English</option>
              <option>Hindi</option>
            </select>

            <select
              onChange={(e) => setLevel(e.target.value)}
              disabled={learnLoading}
              value={level}
            >
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select>
          </div>

          <button onClick={explainTopic} disabled={learnLoading}>
            {learnLoading ? "Loading..." : "Explain"}
          </button>

          {explanation && (
            <div className="output-box">
              <h4>📖 Explanation:</h4>
              <p>{explanation}</p>
            </div>
          )}
        </div>
      )}

      {activeTab === "doubt" && (
        <div className="tab-content">
          <div className="section-header">
            <h3>Ask Your Doubt</h3>
            <p>Ask any question and get an instant answer</p>
          </div>

          {doubtError && <div className="error-message">{doubtError}</div>}

          <textarea
            placeholder="Enter your question here... (e.g., What is the difference between let and var in JavaScript?)"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyPress={handleDoubtKeyPress}
            disabled={doubtLoading}
            rows="4"
          />

          <button onClick={askDoubt} disabled={doubtLoading}>
            {doubtLoading ? "Getting Answer..." : "Get Answer"}
          </button>

          {doubtAnswer && (
            <div className="output-box">
              <h4>💡 Answer:</h4>
              <p>{doubtAnswer}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Learn;