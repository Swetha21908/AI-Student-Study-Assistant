const StudyTask = require("../models/studyTask");

// GET STUDENT TASKS
const getTasks = async (req, res) => {
    try {
        const tasks = await StudyTask.find({
            studentId: req.studentId
        });

        res.status(200).json(tasks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ADD STUDY TASK
const addTask = async (req, res) => {
    try {
        const { title } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                message: "Task title is required"
            });
        }

        const task = await StudyTask.create({
            studentId: req.studentId,
            title: title.trim()
        });

        res.status(201).json(task);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// UPDATE TASK STATUS
const updateTask = async (req, res) => {
    try {
        const task = await StudyTask.findOneAndUpdate(
            {
                _id: req.params.id,
                studentId: req.studentId
            },
            { completed: req.body.completed },
            { new: true, runValidators: true }
        );

        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }

        res.status(200).json(task);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// DELETE TASK
const deleteTask = async (req, res) => {
    try {
        const task = await StudyTask.findOneAndDelete({
            _id: req.params.id,
            studentId: req.studentId
        });

        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }

        res.status(200).json({ message: "Task deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getTasks, addTask, updateTask, deleteTask };