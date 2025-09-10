import mongoose from "mongoose";

const therapySchema = new mongoose.Schema({
  name: { type: String, required: true },
  duration: Number,
  description: String,
  indication: String,
  preparation: String,
  aftercare: String,
});

const Therapy = mongoose.model("Therapy", therapySchema);
export default Therapy;
