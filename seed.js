import mongoose from "mongoose";
import dotenv from "dotenv";

import Patient from "./models/Patient.js";
import Therapy from "./models/Therapy.js";
import Notification from "./models/Notification.js";

dotenv.config();

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    // Clear old data
    await Patient.deleteMany();
    await Therapy.deleteMany();
    await Notification.deleteMany();

    // Insert Patients
    await Patient.insertMany([
      {
        name: "Rajesh Kumar",
        age: 45,
        dosha: "Vata-Pitta",
        condition: "Chronic Back Pain",
        therapies: ["Abhyanga", "Kizhi", "Basti"],
        progress: 75,
        nextAppointment: new Date("2025-09-12T10:00:00"),
        sessionsCompleted: 12,
        totalSessions: 16,
        email: "rajesh.kumar@email.com",
        phone: "+91 9876543210",
      },
      {
        name: "Priya Sharma",
        age: 38,
        dosha: "Kapha-Vata",
        condition: "Arthritis",
        therapies: ["Udvartana", "Swedana", "Nasya"],
        progress: 45,
        nextAppointment: new Date("2025-09-11T14:30:00"),
        sessionsCompleted: 8,
        totalSessions: 18,
        email: "priya.sharma@email.com",
        phone: "+91 9876543211",
      },
      {
        name: "Amit Patel",
        age: 52,
        dosha: "Pitta-Kapha",
        condition: "Diabetes Management",
        therapies: ["Virechana", "Abhyanga", "Basti"],
        progress: 30,
        nextAppointment: new Date("2025-09-13T09:00:00"),
        sessionsCompleted: 5,
        totalSessions: 20,
        email: "amit.patel@email.com",
        phone: "+91 9876543212",
      },
    ]);

    // Insert Therapies
    await Therapy.insertMany([
      {
        name: "Abhyanga",
        duration: 60,
        description: "Full body oil massage for Vata balancing",
        indication: "Stress, Joint Pain, Insomnia",
        preparation: "Light meal 2 hours before",
        aftercare: "Rest for 30 minutes, warm water bath",
      },
      {
        name: "Udvartana",
        duration: 45,
        description: "Herbal powder massage for Kapha reduction",
        indication: "Obesity, Diabetes, Skin conditions",
        preparation: "Empty stomach preferred",
        aftercare: "Herbal steam bath, light diet",
      },
      {
        name: "Basti",
        duration: 90,
        description: "Medicated enema therapy for Vata disorders",
        indication: "Constipation, Joint disorders, Neurological issues",
        preparation: "Specific diet 3 days prior",
        aftercare: "Complete rest, specific diet regimen",
      },
      {
        name: "Nasya",
        duration: 30,
        description: "Nasal administration of medicines",
        indication: "Sinusitis, Migraine, Mental clarity",
        preparation: "Face massage, steam inhalation",
        aftercare: "Avoid cold exposure, gargle with warm water",
      },
    ]);

    // Insert Notifications
    await Notification.insertMany([
      {
        type: "appointment_reminder",
        title: "Appointment Reminder",
        message: "Abhyanga therapy tomorrow at 10:00 AM for Rajesh Kumar",
        channel: "WhatsApp",
        status: "delivered",
        timestamp: new Date("2025-09-10T18:00:00"),
        patient: "Rajesh Kumar",
      },
      {
        type: "progress_milestone",
        title: "Progress Milestone",
        message: "Priya Sharma completed 50% of therapy program",
        channel: "SMS",
        status: "delivered",
        timestamp: new Date("2025-09-10T16:30:00"),
        patient: "Priya Sharma",
      },
      {
        type: "system_alert",
        title: "System Alert",
        message: "Room 3 maintenance scheduled for tomorrow",
        channel: "Email",
        status: "pending",
        timestamp: new Date("2025-09-10T14:00:00"),
      },
    ]);

    console.log("✅ Database seeded successfully!");
    process.exit();
  } catch (err) {
    console.error("❌ Error seeding database:", err);
    process.exit(1);
  }
}

seed();
