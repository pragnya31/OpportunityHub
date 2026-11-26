
const mongoose = require("mongoose");

const opportunitySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    company: {
      type: String,
      required: true,
      trim: true,
    },

    description: { type: String, default: "" },
    category: { type: String, default: "Other" },
    location: { type: String, default: "Not specified" },

    workMode: {
      type: String,
      enum: ["Remote", "Hybrid", "On-site", "Not specified"],
      default: "Not specified",
    },

    type: { type: String, default: "Internship" },
    skills: { type: [String], default: [] },
    stipend: { type: String, default: "Not specified" },

    deadline: { type: Date, default: null },
    applicationUrl: { type: String, default: "" },
    sourceUrl: { type: String, default: "" },
    openingDate: { type: Date, default: null },
    applicationStart: { type: Date, default: null },

    // Data provider attribution
    attributionUrl: {
      type: String,
      default: "",
    },

    // Crawler source information
    sourceName: {
      type: String,
      default: "Manual",
      trim: true,
    },

    sourceType: {
      type: String,
      enum: ["Manual", "API", "RSS", "Website"],
      default: "Manual",
    },

    externalId: {
      type: String,
      default: null,
    },

    // Stable key used to prevent duplicate crawler imports
    sourceKey: {
      type: String,
      default: undefined,
    },

    lastCheckedAt: {
      type: Date,
      default: null,
    },

    status: {
      type: String,
      enum: ["Active", "Expired", "Inactive"],
      default: "Active",
    },
  },
  {
    timestamps: true,
  }
);

// Only records with a sourceKey participate in this unique index.
opportunitySchema.index(
  { sourceKey: 1 },
  {
    unique: true,
    sparse: true,
  }
);

module.exports = mongoose.model(
  "Opportunity",
  opportunitySchema
);
