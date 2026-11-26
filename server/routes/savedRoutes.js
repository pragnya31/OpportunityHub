const express = require("express");
const SavedOpportunity = require("../models/SavedOpportunity");
const Opportunity = require("../models/Opportunity");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// All saved-opportunity routes require login
router.use(authMiddleware);

// GET all saved opportunities for logged-in user
router.get("/", async (req, res) => {
  try {
    const saved = await SavedOpportunity.find({
      user: req.user.id || req.user._id,
    })
      .populate("opportunity")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: saved.length,
      data: saved,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch saved opportunities",
    });
  }
});

// SAVE an opportunity
router.post("/:opportunityId", async (req, res) => {
  try {
    const { opportunityId } = req.params;

    if (!/^[0-9a-fA-F]{24}$/.test(opportunityId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid opportunity ID",
      });
    }

    const opportunity = await Opportunity.findById(opportunityId);

    if (!opportunity) {
      return res.status(404).json({
        success: false,
        message: "Opportunity not found",
      });
    }

    const saved = await SavedOpportunity.findOneAndUpdate(
      {
        user: req.user.id || req.user._id,
        opportunity: opportunityId,
      },
      {
        $setOnInsert: {
          user: req.user.id || req.user._id,
          opportunity: opportunityId,
        },
      },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
      }
    ).populate("opportunity");

    res.status(200).json({
      success: true,
      message: "Opportunity saved successfully",
      data: saved,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Opportunity is already saved",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to save opportunity",
    });
  }
});

// REMOVE a saved opportunity
router.delete("/:opportunityId", async (req, res) => {
  try {
    const { opportunityId } = req.params;

    if (!/^[0-9a-fA-F]{24}$/.test(opportunityId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid opportunity ID",
      });
    }

    const deleted = await SavedOpportunity.findOneAndDelete({
      user: req.user.id || req.user._id,
      opportunity: opportunityId,
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Saved opportunity not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Opportunity removed from saved list",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to remove saved opportunity",
    });
  }
});

module.exports = router;