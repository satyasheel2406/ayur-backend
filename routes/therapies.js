import express from "express";
import Therapy from "../models/Therapy.js";

const router = express.Router();

// GET all therapies
router.get("/", async (req, res) => {
  try {
    const therapies = await Therapy.find();
    res.json(therapies);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET a single therapy
router.get("/:id", async (req, res) => {
  try {
    const therapy = await Therapy.findById(req.params.id);
    if (!therapy) {
      return res.status(404).json({ success: false, error: "Therapy not found" });
    }
    res.json(therapy);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST new therapy
router.post("/", async (req, res) => {
  try {
    const therapy = new Therapy(req.body);
    await therapy.save();
    res.json(therapy);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT (update) therapy
router.put("/:id", async (req, res) => {
  try {
    const therapy = await Therapy.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!therapy) {
      return res.status(404).json({ success: false, error: "Therapy not found" });
    }
    res.json(therapy);
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// DELETE therapy
router.delete("/:id", async (req, res) => {
  try {
    const therapy = await Therapy.findByIdAndDelete(req.params.id);
    if (!therapy) {
      return res.status(404).json({ success: false, error: "Therapy not found" });
    }
    res.json({ success: true, message: "Therapy deleted" });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
