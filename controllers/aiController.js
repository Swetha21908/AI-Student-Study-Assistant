const { GoogleGenAI } = require("@google/genai");

const client = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

exports.askAI = async (req, res) => {
    try {
        const { question } = req.body;

        if (typeof question !== "string" || !question.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid question"
            });
        }

        const response = await client.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: question
        });

        return res.status(200).json({
            success: true,
            answer: response.text
        });

    } catch (error) {
        console.error("Gemini Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "AI assistant failed to respond"
        });
    }
};
exports.generateQuiz = async (req, res) => {
    try {
        const { topic } = req.body;

        if (!topic || !topic.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please enter a topic"
            });
        }

        const prompt = `
      Create exactly 5 multiple-choice quiz questions
      about: ${topic}.

      Return ONLY valid JSON in this format:
      [
        {
          "question": "Question text",
          "options": ["Option A", "Option B", "Option C", "Option D"],
          "correctAnswer": "Option A",
          "explanation": "Short explanation"
        }
      ]

      Make the questions suitable for students.
    `;

        const response = await client.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: prompt
        });

        const raw = response.text
            .trim()
            .replace(/^```(?:json)?\s*/i, "")
            .replace(/\s*```$/, "");

        const questions = JSON.parse(raw);

        if (!Array.isArray(questions) || questions.length !== 5) {
            throw new Error("AI returned an invalid quiz");
        }

        res.status(200).json({
            success: true,
            questions
        });

    } catch (error) {
        console.error("Quiz Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to generate quiz"
        });
    }
};

exports.generateNotes = async (req, res) => {
    try {
        const { topic } = req.body;

        if (typeof topic !== "string" || !topic.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please enter a topic"
            });
        }

        const prompt = `
        Create clear and easy-to-understand study notes
        for students about: ${topic}.

        Include:
        1. Introduction
        2. Important points
        3. Key definitions
        4. Summary

        Use simple language and headings.
        `;

        const response = await client.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: prompt
        });

        res.status(200).json({
            success: true,
            notes: response.text
        });

    } catch (error) {
        console.error("Notes Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to generate study notes"
        });
    }
};