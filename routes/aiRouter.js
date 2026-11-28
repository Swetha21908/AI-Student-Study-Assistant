const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");

const {
    askAI,
    generateQuiz,
    generateNotes
} = require("../controllers/aiController");

router.post("/ask", protect, askAI);
router.post("/quiz", protect, generateQuiz);
router.post("/notes", protect, generateNotes);
module.exports = router;