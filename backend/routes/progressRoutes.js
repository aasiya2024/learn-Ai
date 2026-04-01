const express = require("express");
const { createProgress, getAllProgress } = require("../controllers/progressController");

const router = express.Router();

router.post("/", createProgress);
router.get("/", getAllProgress);

module.exports = router;