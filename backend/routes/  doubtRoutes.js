const express = require("express");
const router = express.Router();

const { answerDoubt } = require("../controllers/doubtController");

router.post("/", answerDoubt);

module.exports = router;