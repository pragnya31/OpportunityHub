
const Opportunity = require("../models/Opportunity");

function hasValue(value) {
  return value !== undefined &&
    value !== null &&
    value !== "";
}

function isValidWebUrl(value) {
  if (!value || typeof value !== "string") return false;

  try {
    const url = new URL(value);

    return (
      url.protocol === "http:" ||
      url.protocol === "https:"
    );
  } catch {
    return false;
  }
}

function buildUpdateData(opportunity) {
  const updateData = {
    lastCheckedAt: new Date(),
    status: "Active"
  };

  // Only overwrite existing values with meaningful new values.
  const fields = [
    "title",
    "company",
    "description",
    "category",
    "location",
    "workMode",
    "type",
    "stipend",
    "applicationUrl",
    "sourceUrl",
    "attributionUrl",
    "sourceKey",
    "sourceName",
    "sourceType",
    "externalId"
  ];

  

  for (const field of fields) {
    if (hasValue(opportunity[field])) {
      updateData[field] = opportunity[field];
    }
  }

  // Do not erase existing dates when a source omits them.
  for (const field of [
    "deadline",
    "openingDate",
    "applicationStart"
  ]) {
    if (opportunity[field]) {
      updateData[field] = opportunity[field];
    }
  }

  // Do not replace useful skills with an empty array.
  if (
    Array.isArray(opportunity.skills) &&
    opportunity.skills.length > 0
  ) {
    updateData.skills = opportunity.skills;
  }

  return updateData;
}

async function importOpportunities(opportunities) {
  const results = {
    inserted: 0,
    updated: 0,
    skipped: 0,
    errors: []
  };

  if (!Array.isArray(opportunities)) {
    throw new Error("Import input must be an array.");
  }

  for (const opportunity of opportunities) {
    try {
      // Validate required fields.
      if (
        !opportunity ||
        !opportunity.title ||
        !opportunity.company ||
        !opportunity.sourceKey
      ) {
        results.skipped++;
        continue;
      }

      // This importer is specifically for internship listings.
      if (
        String(opportunity.type || "").trim().toLowerCase() !==
        "internship"
      ) {
        results.skipped++;
        continue;
      }

      // Require a valid employer application URL.
      if (!isValidWebUrl(opportunity.applicationUrl)) {
        results.skipped++;
        continue;
      }

      const identityConditions = [
        { sourceKey: opportunity.sourceKey }
      ];

      if (opportunity.externalId && opportunity.sourceName) {
        identityConditions.push({
          externalId: opportunity.externalId,
          sourceName: opportunity.sourceName
        });
      }

      if (opportunity.sourceName) {
        identityConditions.push({
          title: opportunity.title,
          company: opportunity.company,
          sourceName: opportunity.sourceName
        });
      }

      const existing = await Opportunity.findOne({
        $or: identityConditions
      });

      if (existing) {
        const updateData = buildUpdateData(opportunity);

        await Opportunity.updateOne(
          { _id: existing._id },
          { $set: updateData }
        );

        results.updated++;
      } else {
        await Opportunity.create(opportunity);
        results.inserted++;
      }

    } catch (error) {
      if (error.code === 11000) {
        // Another process may have inserted the same sourceKey.
        results.skipped++;
      } else {
        results.errors.push({
          title: opportunity?.title || "Unknown opportunity",
          message: error.message
        });
      }
    }
  }

  return results;
  
}

module.exports = { importOpportunities };
