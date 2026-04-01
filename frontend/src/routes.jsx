import { Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Signup from "./pages/singup";
import Home from "./pages/Home";
import Learn from "./pages/Learn";
import Doubt from "./pages/Doubt";
import Quiz from "./pages/Quiz";
import FeedbackLab from "./pages/FeedbackLab";

function RoutesPage() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/home" element={<Home />} />
      <Route path="/learn" element={<Learn />} />
      <Route path="/doubt" element={<Doubt />} />
      <Route path="/quiz" element={<Quiz />} />
      <Route path="/phase6" element={<FeedbackLab />} />
    </Routes>
  );
}

export default RoutesPage;