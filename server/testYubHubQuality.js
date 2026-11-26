const axios = require("axios");
const { normalizeJob } = require("./services/opportunityNormalizer");

async function test() {
  const url =
    "https://feeds.yubhub.co/facet/internship/engineering.json";

  console.log("Fetching YubHub feed for quality audit...");

  const response = await axios.get(url, {
    timeout: 20000,
    headers: {
      Accept: "application/json",
      "User-Agent": "OpportunityHub/1.0"
    }
  });

  const jobs = response.data.jobs || [];

  const source = {
    id: "yubhub_engineering",
    company: "YubHub",
    sourceType: "API",
    internshipOnly: true
  };

  const normalized = jobs
    .map(job => normalizeJob(job, source))
    .filter(Boolean);

  const missingTitle = normalized.filter(job => !job.title);
  const missingCompany = normalized.filter(job => !job.company);
  const missingDescription = normalized.filter(job => !job.description);
  const missingApplicationUrl = normalized.filter(
    job => !job.applicationUrl
  );

  const invalidApplicationUrl = normalized.filter(job => {
    try {
      const parsed = new URL(job.applicationUrl);
      return !["http:", "https:"].includes(parsed.protocol);
    } catch {
      return true;
    }
  });

  const duplicateIds = normalized.length -
    new Set(normalized.map(job => job.externalId).filter(Boolean)).size;

  const duplicateKeys = normalized.length -
    new Set(normalized.map(job => job.sourceKey)).size;

  const workModes = {};
  const categories = {};
    const jobTypes = {};

  normalized.forEach(job => {
    workModes[job.workMode] =
      (workModes[job.workMode] || 0) + 1;

    categories[job.category] =
      (categories[job.category] || 0) + 1;
  });

  jobs.forEach(job => {
    const rawType = job["x-job-type"] || "Not provided";

    jobTypes[rawType] =
      (jobTypes[rawType] || 0) + 1;
  });

  console.log("\n========== QUALITY AUDIT ==========");

  console.log({
    recordsReceived: jobs.length,
    recordsNormalized: normalized.length,
    missingTitle: missingTitle.length,
    missingCompany: missingCompany.length,
    missingDescription: missingDescription.length,
    missingApplicationUrl: missingApplicationUrl.length,
    invalidApplicationUrl: invalidApplicationUrl.length,
    duplicateExternalIds: duplicateIds,
    duplicateSourceKeys: duplicateKeys
  });

  console.log("\nWORK MODE DISTRIBUTION:");
  console.table(workModes);

  console.log("\nCATEGORY DISTRIBUTION:");
  console.table(categories);

  console.log("\nRAW FEED JOB TYPE DISTRIBUTION:");
  console.table(jobTypes);

  console.log("\nSAMPLE APPLICATION DOMAINS:");

  normalized.slice(0, 10).forEach(job => {
    console.log({
      title: job.title,
      company: job.company,
      applicationDomain: job.applicationUrl
        ? new URL(job.applicationUrl).hostname
        : "Missing"
    });
  });

  console.log("\nAUDIT RESULT:");

  const passed =
    normalized.length > 0 &&
    missingTitle.length === 0 &&
    missingCompany.length === 0 &&
    missingApplicationUrl.length === 0 &&
    invalidApplicationUrl.length === 0 &&
    duplicateKeys === 0;

  console.log(
    passed
      ? "BASIC QUALITY CHECK PASSED"
      : "REVIEW REQUIRED BEFORE IMPORT"
  );
}

test().catch(error => {
  console.error("AUDIT FAILED:", error.message);
  process.exitCode = 1;
});