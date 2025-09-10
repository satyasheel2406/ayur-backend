import mongoose from "mongoose";

const patientSchema = new mongoose.Schema({
  name: { type: String, required: true },
  age: Number,
  dosha: String,
  condition: String,
  therapies: [String],
  progress: { type: Number, default: 0 },
  nextAppointment: Date,
  sessionsCompleted: { type: Number, default: 0 },
  totalSessions: { type: Number, default: 0 },
  email: String,
  phone: String,
});

const Patient = mongoose.model("Patient", patientSchema);
export default Patient;
