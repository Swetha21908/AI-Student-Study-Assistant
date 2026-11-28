const express = require("express");
const router = express.Router();

const {
    registerStudent,
    loginStudent,
    verifyStudent,
} = require("../controllers/authController");

router.post("/register", registerStudent);
router.post("/login", loginStudent);
router.get("/verify", verifyStudent);

module.exports = router;