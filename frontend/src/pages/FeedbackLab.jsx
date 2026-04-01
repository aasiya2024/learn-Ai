import { useCallback, useEffect, useRef, useState } from "react";
import api from "../services/api";
import "./FeedbackLab.css";

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString();
};

function FeedbackLab() {
  const [tab, setTab] = useState("feedback");
  const [status, setStatus] = useState("");

  const [feedbackForm, setFeedbackForm] = useState({
    studentName: "",
    rating: 5,
    comments: "",
  });
  const [feedbackList, setFeedbackList] = useState([]);
  const allFeedbackRef = useRef(null);

  const [contactForm, setContactForm] = useState({ name: "", email: "", message: "" });
  const [contactList, setContactList] = useState([]);

  const [progressForm, setProgressForm] = useState({
    studentName: "",
    courseName: "",
    completionPercentage: 0,
  });
  const [progressList, setProgressList] = useState([]);

  const [noteForm, setNoteForm] = useState({ title: "", content: "" });
  const [noteList, setNoteList] = useState([]);

  const setFlashStatus = (message) => {
    setStatus(message);
    setTimeout(() => setStatus(""), 1800);
  };

  const loadAllData = useCallback(async () => {
    try {
      const [feedbackRes, contactRes, progressRes, noteRes] = await Promise.all([
        api.get("/feedback"),
        api.get("/contacts"),
        api.get("/progress"),
        api.get("/notes"),
      ]);

      setFeedbackList(feedbackRes.data || []);
      setContactList(contactRes.data || []);
      setProgressList(progressRes.data || []);
      setNoteList(noteRes.data || []);
    } catch {
      setFlashStatus("Could not fetch some data. Check backend server.");
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadAllData();
    }, 0);

    return () => clearTimeout(timer);
  }, [loadAllData]);

  const submitFeedback = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/feedback", {
        ...feedbackForm,
        rating: Number(feedbackForm.rating),
      });

      const savedFeedback = res?.data?.feedback;
      if (savedFeedback) {
        setFeedbackList((prev) => [savedFeedback, ...prev]);
      }

      setFeedbackForm({ studentName: "", rating: 5, comments: "" });
      setFlashStatus("Feedback submitted. Check All Feedback section.");
      setTimeout(() => {
        allFeedbackRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 80);
    } catch {
      setFlashStatus("Failed to submit feedback.");
    }
  };

  const submitContact = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/contacts", contactForm);
      const savedContact = res?.data?.contact;
      if (savedContact) {
        setContactList((prev) => [savedContact, ...prev]);
      }
      setContactForm({ name: "", email: "", message: "" });
      setFlashStatus("Contact saved. Sender details are now visible in All Contacts.");
    } catch {
      setFlashStatus("Failed to submit contact.");
    }
  };

  const submitProgress = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/progress", {
        ...progressForm,
        completionPercentage: Number(progressForm.completionPercentage),
      });
      const savedProgress = res?.data?.progress;
      if (savedProgress) {
        setProgressList((prev) => [savedProgress, ...prev]);
      }
      setProgressForm({ studentName: "", courseName: "", completionPercentage: 0 });
      setFlashStatus("Progress saved.");
    } catch {
      setFlashStatus("Failed to submit progress.");
    }
  };

  const submitNote = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/notes", noteForm);
      const savedNote = res?.data?.note;
      if (savedNote) {
        setNoteList((prev) => [savedNote, ...prev]);
      }
      setNoteForm({ title: "", content: "" });
      setFlashStatus("Note saved.");
    } catch {
      setFlashStatus("Failed to save note.");
    }
  };

  return (
    <div className="feedback-lab-page">
      <div className="feedback-lab-shell">
        <div className="lab-header">
          <h2>AI Study Performance Hub</h2>
          <p>Track learner feedback, contacts, progress, and notes in one smart dashboard</p>
          {status && <span className="status-pill">{status}</span>}
        </div>

        <div className="lab-tabs">
          <button className={tab === "feedback" ? "active" : ""} onClick={() => setTab("feedback")}>Feedback Manager</button>
          <button className={tab === "contact" ? "active" : ""} onClick={() => setTab("contact")}>Contact Collector</button>
          <button className={tab === "progress" ? "active" : ""} onClick={() => setTab("progress")}>Progress Tracker</button>
          <button className={tab === "notes" ? "active" : ""} onClick={() => setTab("notes")}>Quick Notes</button>
        </div>

        {tab === "feedback" && (
          <div className="lab-grid">
            <form className="panel" onSubmit={submitFeedback}>
              <h3>Submit Feedback</h3>
              <input
                placeholder="Student name"
                value={feedbackForm.studentName}
                onChange={(e) => setFeedbackForm((p) => ({ ...p, studentName: e.target.value }))}
                required
              />
              <select
                value={feedbackForm.rating}
                onChange={(e) => setFeedbackForm((p) => ({ ...p, rating: e.target.value }))}
              >
                <option value={5}>5 - Excellent</option>
                <option value={4}>4 - Good</option>
                <option value={3}>3 - Average</option>
                <option value={2}>2 - Needs Work</option>
                <option value={1}>1 - Poor</option>
              </select>
              <textarea
                placeholder="Comments"
                value={feedbackForm.comments}
                onChange={(e) => setFeedbackForm((p) => ({ ...p, comments: e.target.value }))}
                rows={4}
                required
              />
              <button type="submit">Save Feedback</button>
            </form>

            <div className="panel" ref={allFeedbackRef}>
              <h3>All Feedback ({feedbackList.length})</h3>
              <button type="button" onClick={loadAllData}>Refresh List</button>
              <div className="list-wrap">
                {feedbackList.length === 0 && (
                  <p className="empty">No feedback yet. Submit from Feedback Manager to see message here.</p>
                )}
                {feedbackList.map((item) => (
                  <div className="list-card" key={item._id}>
                    <div className="list-head">
                      <strong>From: {item.studentName}</strong>
                      <span>{item.rating}/5</span>
                    </div>
                    <p><strong>Message:</strong> {item.comments}</p>
                    <p><strong>Time:</strong> {formatDate(item.createdAt)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === "contact" && (
          <div className="lab-grid">
            <form className="panel" onSubmit={submitContact}>
              <h3>Contact Form Collector</h3>
              <input
                placeholder="Name"
                value={contactForm.name}
                onChange={(e) => setContactForm((p) => ({ ...p, name: e.target.value }))}
                required
              />
              <input
                type="email"
                placeholder="Email"
                value={contactForm.email}
                onChange={(e) => setContactForm((p) => ({ ...p, email: e.target.value }))}
                required
              />
              <textarea
                placeholder="Message"
                value={contactForm.message}
                onChange={(e) => setContactForm((p) => ({ ...p, message: e.target.value }))}
                rows={4}
                required
              />
              <button type="submit">Save Contact</button>
            </form>

            <div className="panel">
              <h3>All Contacts</h3>
              <div className="list-wrap">
                {contactList.length === 0 && <p className="empty">No contacts yet.</p>}
                {contactList.map((item) => (
                  <div className="list-card" key={item._id}>
                    <div className="list-head">
                      <strong>From: {item.name}</strong>
                      <span>{formatDate(item.submissionDate || item.createdAt)}</span>
                    </div>
                    <p><strong>Email:</strong> {item.email}</p>
                    <p><strong>Message:</strong> {item.message}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === "progress" && (
          <div className="lab-grid">
            <form className="panel" onSubmit={submitProgress}>
              <h3>Student Progress Tracker</h3>
              <input
                placeholder="Student name"
                value={progressForm.studentName}
                onChange={(e) => setProgressForm((p) => ({ ...p, studentName: e.target.value }))}
                required
              />
              <input
                placeholder="Course name"
                value={progressForm.courseName}
                onChange={(e) => setProgressForm((p) => ({ ...p, courseName: e.target.value }))}
                required
              />
              <input
                type="number"
                min={0}
                max={100}
                placeholder="Completion %"
                value={progressForm.completionPercentage}
                onChange={(e) => setProgressForm((p) => ({ ...p, completionPercentage: e.target.value }))}
                required
              />
              <button type="submit">Save Progress</button>
            </form>

            <div className="panel">
              <h3>All Progress Entries</h3>
              <div className="list-wrap">
                {progressList.length === 0 && <p className="empty">No progress data yet.</p>}
                {progressList.map((item) => (
                  <div className="list-card" key={item._id}>
                    <div className="list-head">
                      <strong>{item.studentName}</strong>
                      <span>{item.completionPercentage}%</span>
                    </div>
                    <p>{item.courseName}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === "notes" && (
          <div className="lab-grid">
            <form className="panel" onSubmit={submitNote}>
              <h3>Quick Notes Saver</h3>
              <input
                placeholder="Note title"
                value={noteForm.title}
                onChange={(e) => setNoteForm((p) => ({ ...p, title: e.target.value }))}
                required
              />
              <textarea
                placeholder="Note content"
                value={noteForm.content}
                onChange={(e) => setNoteForm((p) => ({ ...p, content: e.target.value }))}
                rows={5}
                required
              />
              <button type="submit">Save Note</button>
            </form>

            <div className="panel">
              <h3>All Notes</h3>
              <div className="list-wrap">
                {noteList.length === 0 && <p className="empty">No notes yet.</p>}
                {noteList.map((item) => (
                  <div className="list-card" key={item._id}>
                    <div className="list-head">
                      <strong>{item.title}</strong>
                    </div>
                    <p>{item.content}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default FeedbackLab;
