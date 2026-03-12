// import { useState } from "react";
// import "../styles/Learn.css";

// function Learn() {

//   const [topic, setTopic] = useState("");
//   const [level, setLevel] = useState("Beginner");
//   const [language, setLanguage] = useState("English");
//   const [answer, setAnswer] = useState("");

//   const explainTopic = () => {
//     setAnswer(
//       `${topic} is explained in ${language} for ${level} level students. This is a sample explanation for UI demonstration.`
//     );
//   };

//   return (
//     <div>

//       <h2>Learn Topic</h2>

//       <input
//         type="text"
//         placeholder="Enter Topic"
//         value={topic}
//         onChange={(e) => setTopic(e.target.value)}
//       />

//       <select onChange={(e) => setLanguage(e.target.value)}>
//         <option>English</option>
//         <option>Hindi</option>
//       </select>

//       <select onChange={(e) => setLevel(e.target.value)}>
//         <option>Beginner</option>
//         <option>Intermediate</option>
//       </select>

//       <button onClick={explainTopic}>Explain</button>

//       <p>{answer}</p>

//     </div>
//   );
// }

// export default Learn;