
const { fetchHTML } = require("./htmlAdapter");

async function extractJSONLD(url) {
  const $ = await fetchHTML(url);
  const results = [];

  $('script[type="application/ld+json"]').each((_, element) => {
    try {
      const data = JSON.parse($(element).html());

      function collectJobPostings(item) {
        if (!item) return;

        if (Array.isArray(item)) {
          item.forEach(collectJobPostings);
          return;
        }

        if (typeof item !== "object") return;

        if (item["@type"] === "JobPosting" ||
            (Array.isArray(item["@type"]) &&
             item["@type"].includes("JobPosting"))) {
          results.push(item);
        }

        if (item["@graph"]) {
          collectJobPostings(item["@graph"]);
        }

        if (item.mainEntity) {
          collectJobPostings(item.mainEntity);
        }

        if (item.itemListElement) {
          collectJobPostings(item.itemListElement);
        }
      }

      collectJobPostings(data);
    } catch (error) {
      console.warn("Could not parse JSON-LD:", error.message);
    }
  });

  return results;
}

module.exports = { extractJSONLD };
