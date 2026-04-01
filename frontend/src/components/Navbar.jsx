import { Link } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  return (
    <nav>
      <Link to="/home">Home</Link>
      <Link to="/learn">Learn</Link>
      {/* <Link to="/doubt">Ask Doubt</Link> */}
      <Link to="/quiz">Quiz</Link>
      <Link to="/phase6">Data Studio</Link>
    </nav>
  );
}

export default Navbar;