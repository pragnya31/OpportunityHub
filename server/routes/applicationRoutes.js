const express = require("express");
const Application = require("../models/Application");
const Opportunity = require("../models/Opportunity");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authMiddleware);

// GET all applications for logged-in user
router.get("/", async (req, res) => {
  try {
    const applications = await Application.find({
      user: req.user.id,
    })
      .populate("opportunity")
      .sort({ appliedAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch applications",
    });
  }
});

// ADD an application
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

    const existing = await Application.findOne({
      user: req.user.id,
      opportunity: opportunityId,
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "You are already tracking this application",
      });
    }

    const application = await Application.create({
      user: req.user.id,
      opportunity: opportunityId,
      status: "Applied",
      appliedAt: new Date(),
    });

    const populated = await application.populate("opportunity");

    res.status(201).json({
      success: true,
      message: "Application added successfully",
      data: populated,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Application already exists",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to add application",
    });
  }
});

// UPDATE application status and notes
router.patch("/:applicationId", async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { status, notes } = req.body;

    if (!/^[0-9a-fA-F]{24}$/.test(applicationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID",
      });
    }

    const allowedStatuses = [
      "Applied",
      "Assessment",
      "Interview",
      "Offer",
      "Rejected",
      "Withdrawn",
    ];

    const updates = {};

    if (status !== undefined) {
      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid application status",
        });
      }
      updates.status = status;
    }

    if (notes !== undefined) {
      if (typeof notes !== "string") {
        return res.status(400).json({
          success: false,
          message: "Notes must be text",
        });
      }
      updates.notes = notes.trim();
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide a status or notes to update",
      });
    }

    const application = await Application.findOneAndUpdate(
      {
        _id: applicationId,
        user: req.user.id,
      },
      updates,
      { new: true, runValidators: true }
    ).populate("opportunity");

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Application updated successfully",
      data: application,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update application",
    });
  }
});

// DELETE an application
router.delete("/:applicationId", async (req, res) => {
  try {
    const { applicationId } = req.params;

    if (!/^[0-9a-fA-F]{24}$/.test(applicationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID",
      });
    }

    const deleted = await Application.findOneAndDelete({
      _id: applicationId,
      user: req.user.id,
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Application deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete application",
    });
  }
});

module.exports = router;