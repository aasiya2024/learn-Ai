function QuizCard({ question, options, selected, setSelected }) {
  return (
    <div>
      <h3>{question}</h3>

      {options.map((opt, index) => (
        <label key={index}>
          <input
            type="radio"
            name={question}
            value={opt}
            onChange={() => setSelected(opt)}
          />
          {opt}
        </label>
      ))}
    </div>
  );
}

export default QuizCard;