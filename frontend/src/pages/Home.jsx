import { useNavigate } from "react-router-dom";
import "./Home.css";

function Home() {
  const navigate = useNavigate();

  return (
    <div className="home">
      <div className="home-background">
        <div className="gradient-orb orb-1"></div>
        <div className="gradient-orb orb-2"></div>
        <div className="gradient-orb orb-3"></div>
      </div>

      <div className="home-content">
        <div className="hero-section">
          <div className="badge">AI-Powered Learning Platform</div>
          <h1 className="hero-title">
            Learn Anything with <span className="gradient-text">AI</span>
          </h1>
          <p className="hero-subtitle">
            Unlock your potential with personalized AI tutoring, instant doubt resolution, and adaptive quizzes
          </p>

          <div className="hero-quick-stats">
            <div className="quick-stat-card">
              <strong>3X Faster</strong>
              <span>Concept clarity</span>
            </div>
            <div className="quick-stat-card">
              <strong>Real-time AI</strong>
              <span>Guided learning</span>
            </div>
            <div className="quick-stat-card">
              <strong>Daily Growth</strong>
              <span>Track progress</span>
            </div>
          </div>
        </div>

        <div className="features-grid">
          <div className="feature-card" onClick={() => navigate("/learn")}>
            <div className="card-icon learn-icon">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
              </svg>
            </div>
            <h3>Start Learning</h3>
            <p>Get AI-powered explanations on any topic with detailed insights</p>
            <div className="card-arrow">→</div>
          </div>

          <div className="feature-card" onClick={() => navigate("/doubt")}>
            <div className="card-icon doubt-icon">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z" />
              </svg>
            </div>
            <h3>Ask a Doubt</h3>
            <p>Clear your doubts with interactive MCQ quizzes and explanations</p>
            <div className="card-arrow">→</div>
          </div>

          <div className="feature-card" onClick={() => navigate("/quiz")}>
            <div className="card-icon quiz-icon">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z" />
              </svg>
            </div>
            <h3>Take Quiz</h3>
            <p>Test your knowledge with customizable AI-generated quizzes</p>
            <div className="card-arrow">→</div>
          </div>

          <div className="feature-card" onClick={() => navigate("/phase6")}>
            <div className="card-icon learn-icon">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v18h16.5M7.5 7.5h9m-9 4.5h9m-9 4.5H12" />
              </svg>
            </div>
            <h3>Phase 6 Database Lab</h3>
            <p>Practice MongoDB + Mongoose with Feedback, Contact, Progress, and Notes</p>
            <div className="card-arrow">→</div>
          </div>
        </div>

        <div className="stats-section">
          <div className="stat-item">
            <div className="stat-number">∞</div>
            <div className="stat-label">Topics Available</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">24/7</div>
            <div className="stat-label">AI Assistance</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">100%</div>
            <div className="stat-label">Personalized</div>
          </div>
        </div>

        <section className="flow-section">
          <h2>How It Works</h2>
          <p>Simple learning loop designed for consistency and faster outcomes.</p>

          <div className="flow-grid">
            <article className="flow-card">
              <span>01</span>
              <h4>Pick Topic</h4>
              <p>Start with any topic, from basics to advanced interview concepts.</p>
            </article>
            <article className="flow-card">
              <span>02</span>
              <h4>Learn + Ask</h4>
              <p>Get clean explanations, ask doubts, and use voice/photo support.</p>
            </article>
            <article className="flow-card">
              <span>03</span>
              <h4>Practice</h4>
              <p>Attempt quizzes and mini tests to convert concepts into confidence.</p>
            </article>
            <article className="flow-card">
              <span>04</span>
              <h4>Track Progress</h4>
              <p>Use Phase 6 database lab tools to track feedback and learning logs.</p>
            </article>
          </div>
        </section>

        <section className="cta-banner">
          <div>
            <h3>Ready for a focused study sprint?</h3>
            <p>Jump into Learn mode and build your next concept streak.</p>
          </div>
          <button onClick={() => navigate("/learn")}>Start 20-min Session</button>
        </section>
      </div>
    </div>
  );
}

export default Home;