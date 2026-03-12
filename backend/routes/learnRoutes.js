const express = require("express");

const router = express.Router();

const { explainTopic } = require("../controllers/learnController");

router.post("/", explainTopic);

module.exports = router;