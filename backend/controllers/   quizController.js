exports.generateQuiz = (req, res) => {

  const questions = [
    {
      question: "What is JavaScript?",
      options: [
        "Programming Language",
        "Database",
        "Operating System"
      ],
      answer: "Programming Language"
    },
    {
      question: "Which company created JavaScript?",
      options: [
        "Microsoft",
        "Netscape",
        "Google"
      ],
      answer: "Netscape"
    }
  ];

  res.json({ questions });
};