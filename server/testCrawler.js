
const { extractJSONLD } = require("./crawlers/jsonLdAdapter");
const { normalizeJob } = require("./services/opportunityNormalizer");
const sources = require("./config/sources");

async function testMicrosoft() {
  const source = sources.find(
    item => item.id === "microsoft"
  );

  if (!source) {
    console.log("Microsoft source not found.");
    return;
  }

  try {
    console.log("Testing Microsoft career page...");
    console.log("URL:", source.pages[0]);

    const jobs = await extractJSONLD(source.pages[0]);

    console.log("\nJSON-LD job postings found:", jobs.length);

    if (jobs.length === 0) {
      console.log("No JSON-LD JobPosting records found.");
      console.log("This page may require a different extraction method.");
      return;
    }

    console.log("\nFirst extracted job:");
    console.log(JSON.stringify(jobs[0], null, 2));

    const normalized = jobs
      .map(job => normalizeJob(job, source))
      .filter(Boolean);

    console.log("\nInternships after normalization:", normalized.length);

    console.log("\nNormalized results:");
    console.log(JSON.stringify(normalized.slice(0, 3), null, 2));

  } catch (error) {
    console.error("\nCrawler test failed:", error.message);
  }
}

testMicrosoft();
