
const axios = require("axios");
const sources = require("./config/sources");
const { normalizeJob } = require("./services/opportunityNormalizer");

async function testSource(source) {
  console.log("\n====================================");
  console.log("SOURCE:", source.company);
  console.log("====================================");

  try {
    const response = await axios.get(source.url, {
      timeout: 30000,
      headers: {
        Accept: "application/json",
        "User-Agent": "OpportunityHub/1.0",
      },
    });

    const jobs = Array.isArray(response.data)
      ? response.data
      : [];

    const normalized = jobs
      .map(job => normalizeJob(job, source))
      .filter(Boolean);

    console.log("Raw postings:", jobs.length);
    console.log("Valid internships:", normalized.length);
    console.log("Rejected postings:", jobs.length - normalized.length);

    console.log("\nNORMALIZED INTERNSHIP SAMPLES:");

    normalized.slice(0, 5).forEach((job, index) => {
      console.log(`\n${index + 1}. ${job.title}`);
      console.log("Company:", job.company);
      console.log("Location:", job.location);
      console.log("Work mode:", job.workMode);
      console.log("Application:", job.applicationUrl);
    });

    return {
      company: source.company,
      received: jobs.length,
      normalized: normalized.length,
      rejected: jobs.length - normalized.length,
    };
  } catch (error) {
    console.log("SOURCE TEST FAILED:", error.response?.status || error.message);

    return {
      company: source.company,
      error: error.message,
    };
  }
}

async function runTests() {
  const selectedSources = [
    "drivetrain",
    "weekday",
    "wing_assistant",
  ];

  const results = [];

  for (const id of selectedSources) {
    const source = sources.find(item => item.id === id);

    if (!source) {
      console.log("Source not found:", id);
      continue;
    }

    results.push(await testSource(source));
  }

  console.log("\n\n========== FINAL SUMMARY ==========");

  console.table(results);
}

runTests().catch(error => {
  console.error("TEST FAILED:", error);
  process.exitCode = 1;
});
