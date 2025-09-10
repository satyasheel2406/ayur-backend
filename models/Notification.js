import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema({
  type: String,
  title: String,
  message: String,
  channel: String,
  status: { type: String, default: "pending" },
  timestamp: { type: Date, default: Date.now },
  patient: String,
});

const Notification = mongoose.model("Notification", notificationSchema);
export default Notification;
