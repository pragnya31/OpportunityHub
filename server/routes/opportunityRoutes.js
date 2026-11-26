
const express = require("express");
const Opportunity = require("../models/Opportunity");

const router = express.Router();

// GET all opportunities
router.get("/", async (req, res) => {
  try {
    const opportunities = await Opportunity.find().sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: opportunities.length,
      data: opportunities,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch opportunities",
    });
  }
});

// GET one opportunity by ID
router.get("/:id", async (req, res) => {
  try {
    if (!/^[0-9a-fA-F]{24}$/.test(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid opportunity ID",
      });
    }

    const opportunity = await Opportunity.findById(req.params.id);

    if (!opportunity) {
      return res.status(404).json({
        success: false,
        message: "Opportunity not found",
      });
    }

    res.status(200).json({
      success: true,
      data: opportunity,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch opportunity",
    });
  }
});

module.exports = router;