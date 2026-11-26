
const axios = require("axios");
const sources = require("./config/sources");
const { normalizeJob } = require("./services/opportunityNormalizer");

async function runTest() {
  const source = sources.find(s => s.id === "internscan_india");

  if (!source) {
    throw new Error("InternScan source not found in sources.js");
  }

  console.log("Fetching InternScan India feed...");

  const response = await axios.get(source.url, {
    timeout: 30000,
    headers: { Accept: "application/json" }
  });

  const jobs = response.data.jobs || [];

  console.log("Raw records:", jobs.length);

  const normalized = jobs
    .map(job => normalizeJob(job, source))
    .filter(Boolean);

  console.log("Normalized records:", normalized.length);
  console.log("Rejected records:", jobs.length - normalized.length);

  console.log("\nNORMALIZED SAMPLES:");

  normalized.slice(0, 10).forEach((job, index) => {
    console.log(`\n${index + 1}. ${job.title}`);
    console.log("Company:", job.company);
    console.log("Location:", job.location);
    console.log("Category:", job.category);
    console.log("Application URL:", job.applicationUrl);
  });

  console.log("\n========== SUMMARY ==========");
  console.table({
    received: jobs.length,
    normalized: normalized.length,
    rejected: jobs.length - normalized.length
  });
}

runTest().catch(error => {
  console.error("TEST FAILED:", error.response?.status || error.message);
  process.exitCode = 1;
});
