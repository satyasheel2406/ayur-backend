import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import nodemailer from "nodemailer";
import { GoogleGenerativeAI } from "@google/generative-ai";

import patientRoutes from "./routes/patients.js";
import therapyRoutes from "./routes/therapies.js";
import notificationRoutes from "./routes/notifications.js";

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
const model = genAI.getGenerativeModel({ model: "gemini-pro" });

// API Endpoints
app.use("/api/patients", patientRoutes);
app.use("/api/therapies", therapyRoutes);
app.use("/api/notifications", notificationRoutes);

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

// New AI recommendations endpoint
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


// Helper function to get patient details
async function getPatientById(id) {
    // This is a placeholder. You need to implement this to fetch patient data from your MongoDB.
    // For now, it returns a mock patient.
    const patients = [
      { _id: "P001", name: "Rajesh Kumar", dosha: "Vata-Pitta", condition: "Chronic Back Pain" },
      { _id: "P002", name: "Priya Sharma", dosha: "Pitta-Kapha", condition: "Arthritis" },
      { _id: "P003", name: "Amit Patel", dosha: "Kapha-Vata", condition: "Digestive Issues" },
      { _id: "P004", name: "Satyasheel Raman", dosha: "Vata", condition: "Stress" }
    ];
    return patients.find(p => p._id === id);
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
