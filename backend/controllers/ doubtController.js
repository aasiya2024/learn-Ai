exports.answerDoubt = (req, res) => {

  const { question } = req.body;

  const answer =
    "This is a sample answer generated from backend. In future AI will answer this question.";

  res.json({ answer });
};