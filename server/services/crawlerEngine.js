
const { acquireData } = require("./adapterManager");
const { normalizeJob } = require("./opportunityNormalizer");
const { importOpportunities } = require("./opportunityImporter");
const { extractDeadlineFromPage } = require("./deadlineExtractor");

function getRecords(data, method) {
  if (Array.isArray(data)) return data;

  if (!data || typeof data !== "object") return [];

  if (Array.isArray(data.jobs)) return data.jobs;
  if (Array.isArray(data.results)) return data.results;
  if (Array.isArray(data.opportunities)) return data.opportunities;
  if (Array.isArray(data.data)) return data.data;

  if (method === "HTML" || method === "HTML_PAGE") return [];

  return [data];
}

async function runCrawler(sources, importer = importOpportunities) {
  const summary = {
    sourcesChecked: 0,
    extracted: 0,
    normalized: 0,
    deadlinesFoundOnPages: 0,
    inserted: 0,
    updated: 0,
    skipped: 0,
    errors: []
  };

  for (const source of sources) {
    if (!source.enabled) continue;

    summary.sourcesChecked++;

    const method = (
      source.method || source.acquisitionMethod || "JSONLD"
    ).toUpperCase();

    const urls = source.pages || [source.url];

    for (const url of urls.filter(Boolean)) {
      try {
        console.log(`Checking ${source.company}: ${url}`);
        console.log(`Acquisition method: ${method}`);

        const data = await acquireData({
          ...source,
          method,
          url
        });

        const records = getRecords(data, method);
        summary.extracted += records.length;

        const normalizedJobs = records
          .map((job) => normalizeJob(job, source))
          .filter(Boolean);

        summary.normalized += normalizedJobs.length;

        // Extract explicit deadlines from opportunity pages.
        for (const opportunity of normalizedJobs) {
          if (opportunity.deadline) continue;

          const pageUrl =
            opportunity.sourceUrl ||
            opportunity.applicationUrl;

          if (!pageUrl) continue;

          try {
            const extractedDeadline =
              await extractDeadlineFromPage(pageUrl);

            if (extractedDeadline) {
              opportunity.deadline = extractedDeadline;
              summary.deadlinesFoundOnPages++;

              console.log(
                `[DEADLINE FOUND] ${opportunity.title}: ` +
                `${new Date(extractedDeadline).toLocaleDateString("en-IN")}`
              );
            }
          } catch (deadlineError) {
            console.warn(
              `[DEADLINE CHECK FAILED] ${opportunity.title}:`,
              deadlineError.message
            );
          }
        }

        const result = await importer(normalizedJobs);

        summary.inserted += result.inserted || 0;
        summary.updated += result.updated || 0;
        summary.skipped += result.skipped || 0;

        if (result.errors) {
          summary.errors.push(...result.errors);
        }

        console.log(
          `${source.company}: ${result.inserted || 0} inserted, ` +
          `${result.updated || 0} updated, ` +
          `${result.skipped || 0} skipped`
        );

      } catch (error) {
        console.error(
          `Error processing ${source.company}:`,
          error.message
        );

        summary.errors.push({
          source: source.company,
          url,
          message: error.message
        });
      }
    }
  }

  console.log("\n========== CRAWLER SUMMARY ==========");
  console.log(summary);

  return summary;
}

module.exports = { runCrawler };
