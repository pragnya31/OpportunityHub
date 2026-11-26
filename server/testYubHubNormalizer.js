
const axios = require("axios");
const { normalizeJob } = require("./services/opportunityNormalizer");
const sources = require("./config/sources");

async function test() {
  const source = sources.find(
    item => item.id === "yubhub_engineering"
  );

  if (!source) {
    throw new Error("YubHub source not found in sources.js");
  }

  const url = source.url;

  console.log("Fetching YubHub internship feed...");
  console.log("Attribution URL:", source.attributionUrl);

  const response = await axios.get(url, {
    timeout: 20000,
    headers: {
      Accept: "application/json",
      "User-Agent": "OpportunityHub/1.0"
    }
  });

  const jobs = response.data.jobs || [];

  console.log("Records received:", jobs.length);

  const normalized = jobs
    .map(job => normalizeJob(job, source))
    .filter(Boolean);

  console.log("Records normalized:", normalized.length);

  console.log("\nFIRST THREE NORMALIZED RECORDS:");

  console.log(
    JSON.stringify(normalized.slice(0, 3), null, 2)
  );

  console.log("\nNORMALIZATION SUMMARY");

  console.log({
    received: jobs.length,
    normalized: normalized.length,
    rejected: jobs.length - normalized.length
  });

  const attributionCorrect = normalized.every(
    job => job.attributionUrl === "https://yubhub.co"
  );

  console.log(
    "\nATTRIBUTION CHECK:",
    attributionCorrect ? "PASSED" : "FAILED"
  );
}

test().catch(error => {
  console.error("TEST FAILED:", error.message);
  process.exitCode = 1;
});
