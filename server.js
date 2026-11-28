console.log("MY UPDATED SERVER.JS IS RUNNING");
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRouter");
const studyTaskRoutes = require("./routes/studyTaskRoutes");
const aiRoutes = require("./routes/aiRouter");

const app = express();
app.get("/test", (req, res) => {
    res.send("MY BACKEND IS WORKING");
});

app.use(cors());
app.use(express.json());


// Routes
app.use("/api/auth", authRoutes);
app.use("/api/study-tasks", studyTaskRoutes);

app.use("/api/ai", aiRoutes);

// Test route
app.get("/test", (req, res) => {
    res.send("MY BACKEND IS WORKING");
});
app.get("/api/ai/test", (req, res) => {
    console.log("AI TEST ROUTE WORKING");

    res.status(200).json({
        success: true,
        message: "AI API is working!"
    });
});
app.get("/", (req, res) => {
    res.send("AI Student Study Assistant Backend is Running");
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        message: "Route not found",
        url: req.originalUrl
    });
});

const PORT = process.env.PORT || 5001;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Startup failed:", error.message);
    }
};

startServer();