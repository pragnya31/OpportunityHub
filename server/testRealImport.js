
require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("./config/db");

const { normalizeJob } = require("./services/opportunityNormalizer");
const { importOpportunities } = require("./services/opportunityImporter");

async function testRealImport() {
  try {
    await connectDB();

    const sampleJob = {
      title: "OpportunityHub Database Test Internship",
      description: "Temporary test record for verifying MongoDB import.",
      hiringOrganization: {
        name: "OpportunityHub Test Company"
      },
      url: "https://example.com/opportunityhub-test",
      identifier: {
        value: "OH-DATABASE-TEST-001"
      },
      jobLocation: {
        address: {
          addressLocality: "Indore",
          addressCountry: "IN"
        }
      }
    };

    const source = {
      id: "opportunityhub-test",
      company: "OpportunityHub Test Company",
      sourceType: "Website",
      internshipOnly: true
    };

    const opportunity = normalizeJob(sampleJob, source);

    if (!opportunity) {
      throw new Error("Test opportunity normalization failed");
    }

    const result = await importOpportunities([opportunity]);

    console.log("\nIMPORT RESULT:");
    console.log(JSON.stringify(result, null, 2));

    const saved = await mongoose.connection
      .collection("opportunities")
      .findOne({ sourceKey: opportunity.sourceKey });

    if (saved) {
      console.log("\nREAL MONGODB IMPORT SUCCESSFUL");
      console.log("Saved title:", saved.title);
      console.log("Saved company:", saved.company);
    } else {
      throw new Error("Test record was not found in MongoDB");
    }

  } catch (error) {
    console.error("\nIMPORT TEST FAILED:", error.message);
    process.exitCode = 1;

  } finally {
    await mongoose.disconnect();
  }
}

testRealImport();
