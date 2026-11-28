const express = require("express");
const router = express.Router();
console.log("STUDY TASK ROUTES LOADED");

const protect = require("../middleware/authMiddleware");

const {
    getTasks,
    addTask,
    updateTask,
    deleteTask
} = require("../controllers/studyTaskController");
router.get("/", (req, res, next) => {
    console.log("GET STUDY TASKS ROUTE REACHED");
    next();
}, protect, getTasks);
router.post("/", protect, addTask);
router.put("/:id", protect, updateTask);
router.delete("/:id", protect, deleteTask);

module.exports = router;