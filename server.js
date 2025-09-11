import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import nodemailer from "nodemailer";
import { GoogleGenerativeAI } from "@google/generative-ai";

import authRoutes from "./routes/auth.js"; // NEW

import patientRoutes from "./routes/patients.js";
import therapyRoutes from "./routes/therapies.js";
import notificationRoutes from "./routes/notifications.js";
import appointmentRoutes from "./routes/appointments.js"; // NEW: Import the appointments router
import Patient from "./models/Patient.js"; // NEW: Import Patient model to fix hardcoding

dotenv.config();
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Nodemailer Transporter
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Gemini API setup
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

// API Endpoints
app.use("/api/patients", patientRoutes);
app.use("/api/therapies", therapyRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/appointments", appointmentRoutes); // NEW: Use the appointments router
// Auth Routes
app.use("/api/auth", authRoutes);


// New email sending endpoint
app.post('/api/send-email', async (req, res) => {
    const { to, subject, message } = req.body;
    if (!to || !subject || !message) {
        return res.status(400).json({ success: false, error: 'Missing required fields' });
    }

    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: to,
        subject: subject,
        text: message
    };

    try {
        await transporter.sendMail(mailOptions);
        res.json({ success: true });
    } catch (error) {
        console.error('Error sending email:', error);
        res.status(500).json({ success: false, error: 'Failed to send email' });
    }
});

// New AI recommendations endpoint (Fix applied here)
app.post('/api/ai-recommendations', async (req, res) => {
    const { patientId, therapyType, preferredDate } = req.body;
    
    if (!patientId || !therapyType || !preferredDate) {
        return res.status(400).json({ success: false, error: "Missing required fields for AI recommendation." });
    }

    try {
        const patient = await getPatientById(patientId);
        
        const prompt = `A patient named ${patient.name} with a ${patient.dosha} constitution and a primary condition of ${patient.condition} wants to schedule a ${therapyType} therapy on ${preferredDate}. Based on this, provide three scheduling recommendations. For each recommendation, include an optimal time, a suggested room, and a brief pre-procedure advice based on Ayurvedic principles. Return the response as a JSON array of objects, with each object having keys: time, location, and prep.`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        const recommendations = JSON.parse(text);

        res.json({ success: true, recommendations });
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        res.status(500).json({ success: false, error: "Failed to get AI recommendations." });
    }
});

// NEW CHATBOT ENDPOINT
app.post('/api/ayur-chat', async (req, res) => {
    const { message } = req.body;
    if (!message) {
        return res.status(400).json({ success: false, error: 'Message field is required.' });
    }

    try {
        const chat = model.startChat({
            history: [
                {
                    role: "user",
                    parts: [{ text: "You are an expert Ayurvedic health assistant named Ayur. Your tone should be calming and professional. Always provide helpful, concise, and safe recommendations based on a user's query about Ayurveda, wellness, or Panchakarma. Do not provide a long essay in a single response." }]
                },
                {
                    role: "model",
                    parts: [{ text: "Namaste! 🙏 I'm your Ayur Chatbot, here to assist you with Ayurvedic queries and information. How can I help you today?" }]
                },
            ],
            generationConfig: {
                maxOutputTokens: 150,
            },
        });

        const result = await chat.sendMessage(message);
        const responseText = result.response.text();

        res.json({ success: true, text: responseText });
    } catch (error) {
        console.error("Error calling Gemini Chat API:", error);
        res.status(500).json({ success: false, error: "Failed to get a response from the chatbot." });
    }
});

// UPDATED: Now fetches patient data from the MongoDB database
async function getPatientById(id) {
    try {
        const patient = await Patient.findById(id);
        return patient;
    } catch (err) {
        console.error("Error fetching patient from database:", err);
        return null;
    }
}

// Connect MongoDB
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
    console.error("❌ Missing MONGO_URI in .env file");
    process.exit(1);
}

mongoose
    .connect(MONGO_URI)
    .then(() => {
        console.log("✅ MongoDB Connected");
        app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
    })
    .catch((err) => {
        console.error("❌ MongoDB connection error:", err.message);
        process.exit(1);
    });
