import { useState, useEffect, useRef } from "react";
import api from "../services/api";
import "./Learn.css";

const extractSentences = (text) => {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((line) => line.trim())
    .filter((line) => line.length > 35);
};

const buildFlashcards = (text) => {
  const sentences = extractSentences(text).slice(0, 6);

  return sentences.map((sentence, index) => ({
    id: `${Date.now()}-${index}`,
    question: `Key idea ${index + 1}`,
    answer: sentence,
  }));
};

const shuffleArray = (arr) => {
  const copied = [...arr];
  for (let i = copied.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copied[i], copied[j]] = [copied[j], copied[i]];
  }
  return copied;
};

const buildMiniQuiz = (text) => {
  const sentences = extractSentences(text).slice(0, 4);
  const allWords = text.match(/[A-Za-z]{5,}/g) || [];
  const uniqueWords = [...new Set(allWords.map((word) => word.toLowerCase()))];

  return sentences
    .map((sentence, index) => {
      const wordsInSentence = sentence.match(/[A-Za-z]{5,}/g) || [];
      if (wordsInSentence.length === 0) {
        return null;
      }

      const answerWord = wordsInSentence
        .sort((a, b) => b.length - a.length)[0]
        .toLowerCase();

      const maskedSentence = sentence.replace(
        new RegExp(`\\b${answerWord}\\b`, "i"),
        "_____"
      );

      const distractors = uniqueWords
        .filter((word) => word !== answerWord)
        .slice(0, 8);

      const optionsPool = shuffleArray([answerWord, ...distractors]).slice(0, 4);

      if (!optionsPool.includes(answerWord)) {
        optionsPool[0] = answerWord;
      }

      return {
        id: `${Date.now()}-quiz-${index}`,
        question: `Fill in the blank: ${maskedSentence}`,
        options: shuffleArray(optionsPool),
        correctAnswer: answerWord,
      };
    })
    .filter(Boolean);
};

const buildQuickNotes = (text) => {
  const keyLines = extractSentences(text).slice(0, 4);

  return keyLines.map((line) => `- ${line}`).join("\n");
};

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

  // Study toolkit states
  const [studyNotes, setStudyNotes] = useState("");
  const [notesMessage, setNotesMessage] = useState("");
  const [flashcards, setFlashcards] = useState([]);
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [showCardAnswer, setShowCardAnswer] = useState(false);
  const [miniQuiz, setMiniQuiz] = useState([]);
  const [quizSelections, setQuizSelections] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [uploadedImages, setUploadedImages] = useState([]);
  const [copyMessage, setCopyMessage] = useState("");
  const [voiceMessage, setVoiceMessage] = useState("");
  const [isListeningTopic, setIsListeningTopic] = useState(false);
  const [isListeningQuestion, setIsListeningQuestion] = useState(false);
  const [isSpeakingExplanation, setIsSpeakingExplanation] = useState(false);
  const [isSpeakingDoubt, setIsSpeakingDoubt] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const videoRef = useRef(null);
  const fileInputRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const speechRecognitionRef = useRef(null);
  const uploadedImagesRef = useRef([]);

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

  useEffect(() => {
    if (!topic.trim()) {
      setStudyNotes("");
      return;
    }

    const noteKey = `learnNotes_${topic.trim().toLowerCase()}`;
    const savedNotes = localStorage.getItem(noteKey);
    setStudyNotes(savedNotes || "");
  }, [topic]);

  useEffect(() => {
    uploadedImagesRef.current = uploadedImages;
  }, [uploadedImages]);

  useEffect(() => {
    return () => {
      uploadedImagesRef.current.forEach((image) => URL.revokeObjectURL(image.preview));
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (speechRecognitionRef.current) {
        speechRecognitionRef.current.abort();
      }
      window.speechSynthesis.cancel();
    };
  }, []);

  const explainTopic = async () => {
    if (!topic.trim()) {
      setLearnError("Please enter a topic");
      return;
    }

    setLearnLoading(true);
    setLearnError("");
    setExplanation("");
    setFlashcards([]);
    setMiniQuiz([]);
    setQuizSelections({});
    setQuizSubmitted(false);
    setActiveCardIndex(0);
    setShowCardAnswer(false);

    try {
      const res = await api.post("/learn", {
        topic,
        level,
        language
      });

      const result = res.data.explanation;
      setExplanation(result);
      setStudyNotes((prev) => prev || buildQuickNotes(result));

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
      const res = await api.post("/doubt", {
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
      setFlashcards([]);
      setMiniQuiz([]);
      setQuizSelections({});
      setQuizSubmitted(false);
      setShowCardAnswer(false);
      setActiveCardIndex(0);
      setShowHistory(false);
    } else {
      setQuestion(item.question);
      setDoubtAnswer(item.answer);
      setShowHistory(false);
    }
  };

  const handleGenerateFlashcards = () => {
    const cards = buildFlashcards(explanation);
    setFlashcards(cards);
    setActiveCardIndex(0);
    setShowCardAnswer(false);
  };

  const handleGenerateMiniQuiz = () => {
    const generatedQuiz = buildMiniQuiz(explanation);
    setMiniQuiz(generatedQuiz);
    setQuizSelections({});
    setQuizSubmitted(false);
  };

  const handleSaveNotes = () => {
    if (!topic.trim()) {
      setNotesMessage("Enter topic first to save notes.");
      return;
    }

    const noteKey = `learnNotes_${topic.trim().toLowerCase()}`;
    localStorage.setItem(noteKey, studyNotes);
    setNotesMessage("Notes saved successfully.");

    setTimeout(() => {
      setNotesMessage("");
    }, 2000);
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files || []);

    const validFiles = files.filter((file) => file.type.startsWith("image/"));
    const formatted = validFiles.map((file) => ({
      id: `${Date.now()}-${file.name}`,
      name: file.name,
      preview: URL.createObjectURL(file),
    }));

    setUploadedImages((prev) => [...prev, ...formatted].slice(0, 4));
    e.target.value = "";
  };

  const openFilePicker = () => {
    fileInputRef.current?.click();
  };

  const openCamera = async () => {
    try {
      setCameraError("");
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      mediaStreamRef.current = stream;
      setCameraOpen(true);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      setCameraError("Camera access denied or unavailable.");
    }
  };

  const closeCamera = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    setCameraOpen(false);
  };

  const captureFromCamera = () => {
    if (!videoRef.current) {
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 360;
    const context = canvas.getContext("2d");

    if (!context) {
      setCameraError("Failed to capture image.");
      return;
    }

    context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    const preview = canvas.toDataURL("image/png");

    const cameraImage = {
      id: `${Date.now()}-camera`,
      name: `camera-${new Date().toLocaleTimeString()}.png`,
      preview,
      fromCamera: true,
    };

    setUploadedImages((prev) => [...prev, cameraImage].slice(0, 4));
  };

  const setVoiceStatus = (message) => {
    setVoiceMessage(message);
    setTimeout(() => setVoiceMessage(""), 2000);
  };

  const getSpeechRecognition = () => {
    return (
      window.SpeechRecognition ||
      window.webkitSpeechRecognition ||
      window.mozSpeechRecognition ||
      window.msSpeechRecognition
    );
  };

  const startVoiceInput = (target) => {
    const SpeechRecognition = getSpeechRecognition();

    if (!SpeechRecognition) {
      setVoiceStatus("Voice input not supported. Please use latest Chrome.");
      return;
    }

    if (speechRecognitionRef.current) {
      speechRecognitionRef.current.abort();
    }

    const recognition = new SpeechRecognition();
    speechRecognitionRef.current = recognition;
    recognition.lang = language === "Hindi" ? "hi-IN" : "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    if (target === "topic") {
      setIsListeningTopic(true);
    } else {
      setIsListeningQuestion(true);
    }

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      if (target === "topic") {
        setTopic((prev) => `${prev} ${transcript}`.trim());
      } else {
        setQuestion((prev) => `${prev} ${transcript}`.trim());
      }
      setVoiceStatus("Voice text added.");
    };

    recognition.onerror = (event) => {
      const errorMap = {
        "not-allowed": "Microphone permission denied.",
        "service-not-allowed": "Microphone access blocked by browser.",
        "audio-capture": "No microphone found.",
        network: "Network issue during voice input.",
        aborted: "Voice input stopped.",
        "no-speech": "No speech detected. Try again.",
      };

      setVoiceStatus(errorMap[event.error] || "Voice input failed.");
      setIsListeningTopic(false);
      setIsListeningQuestion(false);
      speechRecognitionRef.current = null;
    };

    recognition.onend = () => {
      setIsListeningTopic(false);
      setIsListeningQuestion(false);
      speechRecognitionRef.current = null;
    };

    try {
      recognition.start();
    } catch {
      setIsListeningTopic(false);
      setIsListeningQuestion(false);
      speechRecognitionRef.current = null;
      setVoiceStatus("Could not start voice input. Try once more.");
    }
  };

  const speakText = (text, target) => {
    if (!text?.trim()) {
      setVoiceStatus("No text available for voice output.");
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === "Hindi" ? "hi-IN" : "en-US";

    if (target === "explanation") {
      setIsSpeakingExplanation(true);
      setIsSpeakingDoubt(false);
    } else {
      setIsSpeakingDoubt(true);
      setIsSpeakingExplanation(false);
    }

    utterance.onend = () => {
      setIsSpeakingExplanation(false);
      setIsSpeakingDoubt(false);
    };

    utterance.onerror = () => {
      setVoiceStatus("Voice playback failed.");
      setIsSpeakingExplanation(false);
      setIsSpeakingDoubt(false);
    };

    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    window.speechSynthesis.cancel();
    setIsSpeakingExplanation(false);
    setIsSpeakingDoubt(false);
  };

  const handleRemoveImage = (id) => {
    setUploadedImages((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) {
        URL.revokeObjectURL(target.preview);
      }
      return prev.filter((item) => item.id !== id);
    });
  };

  const handleCopyText = async (text, label) => {
    if (!text?.trim()) {
      setCopyMessage(`No ${label} to copy.`);
      setTimeout(() => setCopyMessage(""), 1800);
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
      setCopyMessage(`${label} copied.`);
    } catch {
      setCopyMessage("Copy failed. Try again.");
    }

    setTimeout(() => setCopyMessage(""), 1800);
  };

  const quizScore = miniQuiz.reduce((score, item) => {
    if (!quizSubmitted) {
      return score;
    }

    return quizSelections[item.id] === item.correctAnswer ? score + 1 : score;
  }, 0);

  const estimatedReadTime = Math.max(
    1,
    Math.ceil((explanation.split(/\s+/).filter(Boolean).length || 0) / 180)
  );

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

          <div className="quick-actions">
            <button type="button" onClick={() => handleCopyText(topic, "Topic")}>Copy Topic</button>
            <button
              type="button"
              onClick={() => startVoiceInput("topic")}
              disabled={isListeningTopic}
            >
              {isListeningTopic ? "Listening..." : "Voice Topic"}
            </button>
          </div>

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

          <div className="upload-panel">
            <div className="upload-head">
              <label htmlFor="learn-image-upload" className="upload-label">
                Upload Reference Photo
              </label>
              <div className="inline-actions">
                <button type="button" onClick={openFilePicker}>Choose Images</button>
                {!cameraOpen && (
                  <button type="button" onClick={openCamera}>Open Camera</button>
                )}
                {cameraOpen && (
                  <>
                    <button type="button" onClick={captureFromCamera}>Capture</button>
                    <button type="button" onClick={closeCamera}>Close Camera</button>
                  </>
                )}
              </div>
            </div>
            <input
              ref={fileInputRef}
              className="hidden-file-input"
              id="learn-image-upload"
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
            />
            {cameraError && <p className="camera-error">{cameraError}</p>}
            {cameraOpen && (
              <div className="camera-preview-wrap">
                <video ref={videoRef} autoPlay playsInline className="camera-preview" />
              </div>
            )}
            {uploadedImages.length > 0 && (
              <div className="upload-grid">
                {uploadedImages.map((image) => (
                  <div key={image.id} className="upload-item">
                    <img src={image.preview} alt={image.name} />
                    <div className="upload-item-meta">
                      <span>{image.name}</span>
                      <button type="button" onClick={() => handleRemoveImage(image.id)}>
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button onClick={explainTopic} disabled={learnLoading}>
            {learnLoading ? "Loading..." : "Explain"}
          </button>

          {explanation && (
            <>
              <div className="output-box">
                <div className="output-head">
                  <h4>📖 Explanation:</h4>
                  <div className="inline-actions">
                    <button
                      type="button"
                      className="copy-btn"
                      onClick={() => handleCopyText(explanation, "Explanation")}
                    >
                      Copy
                    </button>
                    <button
                      type="button"
                      className="copy-btn"
                      onClick={() => speakText(explanation, "explanation")}
                    >
                      {isSpeakingExplanation ? "Speaking..." : "Play Voice"}
                    </button>
                    {isSpeakingExplanation && (
                      <button type="button" className="copy-btn" onClick={stopSpeaking}>
                        Stop
                      </button>
                    )}
                  </div>
                </div>
                <p>{explanation}</p>
              </div>

              <div className="learning-stats">
                <div className="stat-pill">Read time: {estimatedReadTime} min</div>
                <div className="stat-pill">
                  Word count: {explanation.split(/\s+/).filter(Boolean).length}
                </div>
                <div className="stat-pill">Topic: {topic}</div>
              </div>

              <div className="study-tools">
                <h4>Study Toolkit</h4>
                <div className="tool-btn-row">
                  <button type="button" onClick={handleGenerateFlashcards}>
                    Generate Flashcards
                  </button>
                  <button type="button" onClick={handleGenerateMiniQuiz}>
                    Generate Mini Quiz
                  </button>
                </div>

                <div className="notes-box">
                  <div className="notes-header">
                    <h5>My Notes</h5>
                    <div className="inline-actions">
                      <button type="button" onClick={handleSaveNotes}>
                        Save Notes
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopyText(studyNotes, "Notes")}
                      >
                        Copy Notes
                      </button>
                    </div>
                  </div>
                  <textarea
                    value={studyNotes}
                    onChange={(e) => setStudyNotes(e.target.value)}
                    rows="5"
                    placeholder="Write your summary notes here..."
                  />
                  {notesMessage && <p className="notes-message">{notesMessage}</p>}
                  {copyMessage && <p className="copy-message">{copyMessage}</p>}
                  {voiceMessage && <p className="copy-message">{voiceMessage}</p>}
                </div>
              </div>

              {flashcards.length > 0 && (
                <div className="flashcard-section">
                  <h4>Flashcards</h4>
                  <div
                    className="flashcard"
                    onClick={() => setShowCardAnswer(!showCardAnswer)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        setShowCardAnswer(!showCardAnswer);
                      }
                    }}
                  >
                    <p className="flashcard-label">
                      {showCardAnswer ? "Answer" : "Prompt"}
                    </p>
                    <p className="flashcard-text">
                      {showCardAnswer
                        ? flashcards[activeCardIndex].answer
                        : flashcards[activeCardIndex].question}
                    </p>
                    <small>Click card to flip</small>
                  </div>

                  <div className="flashcard-controls">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveCardIndex((prev) => Math.max(prev - 1, 0));
                        setShowCardAnswer(false);
                      }}
                      disabled={activeCardIndex === 0}
                    >
                      Previous
                    </button>
                    <span>
                      {activeCardIndex + 1}/{flashcards.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveCardIndex((prev) =>
                          Math.min(prev + 1, flashcards.length - 1)
                        );
                        setShowCardAnswer(false);
                      }}
                      disabled={activeCardIndex === flashcards.length - 1}
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}

              {miniQuiz.length > 0 && (
                <div className="quiz-section">
                  <h4>Mini Quiz</h4>

                  {miniQuiz.map((item, index) => (
                    <div key={item.id} className="quiz-question-card">
                      <p className="quiz-question-title">
                        Q{index + 1}. {item.question}
                      </p>
                      <div className="quiz-options">
                        {item.options.map((option) => {
                          const isSelected = quizSelections[item.id] === option;
                          const isCorrect = quizSubmitted && option === item.correctAnswer;
                          const isWrongSelection =
                            quizSubmitted && isSelected && option !== item.correctAnswer;

                          return (
                            <button
                              key={`${item.id}-${option}`}
                              type="button"
                              className={`quiz-option ${
                                isCorrect ? "correct" : ""
                              } ${isWrongSelection ? "wrong" : ""}`}
                              onClick={() =>
                                !quizSubmitted &&
                                setQuizSelections((prev) => ({ ...prev, [item.id]: option }))
                              }
                              disabled={quizSubmitted}
                            >
                              <span>{option}</span>
                              {isSelected && !quizSubmitted && " ✓"}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() => setQuizSubmitted(true)}
                    disabled={
                      quizSubmitted ||
                      Object.keys(quizSelections).length !== miniQuiz.length
                    }
                  >
                    Submit Quiz
                  </button>

                  {quizSubmitted && (
                    <p className="quiz-score">
                      Score: {quizScore}/{miniQuiz.length}
                    </p>
                  )}
                </div>
              )}
            </>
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

          <div className="quick-actions">
            <button type="button" onClick={() => handleCopyText(question, "Question")}>Copy Question</button>
            <button
              type="button"
              onClick={() => startVoiceInput("question")}
              disabled={isListeningQuestion}
            >
              {isListeningQuestion ? "Listening..." : "Voice Question"}
            </button>
          </div>

          <button onClick={askDoubt} disabled={doubtLoading}>
            {doubtLoading ? "Getting Answer..." : "Get Answer"}
          </button>

          {doubtAnswer && (
            <div className="output-box">
              <div className="output-head">
                <h4>💡 Answer:</h4>
                <div className="inline-actions">
                  <button
                    type="button"
                    className="copy-btn"
                    onClick={() => handleCopyText(doubtAnswer, "Answer")}
                  >
                    Copy
                  </button>
                  <button
                    type="button"
                    className="copy-btn"
                    onClick={() => speakText(doubtAnswer, "doubt")}
                  >
                    {isSpeakingDoubt ? "Speaking..." : "Play Voice"}
                  </button>
                  {isSpeakingDoubt && (
                    <button type="button" className="copy-btn" onClick={stopSpeaking}>
                      Stop
                    </button>
                  )}
                </div>
              </div>
              <p>{doubtAnswer}</p>
            </div>
          )}
          {(copyMessage || voiceMessage) && (
            <p className="copy-message">{copyMessage || voiceMessage}</p>
          )}
        </div>
      )}
    </div>
  );
}

export default Learn;