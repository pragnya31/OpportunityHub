
const axios = require("axios");
const cheerio = require("cheerio");

const deadlineCache = new Map();

function parseDate(value) {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  // Reject dates that are clearly outside a reasonable job-posting range.
  const year = date.getFullYear();

  if (year < 2020 || year > 2100) {
    return null;
  }

  return date;
}

function isSafePublicUrl(value) {
  try {
    const url = new URL(value);

    if (!["http:", "https:"].includes(url.protocol)) {
      return false;
    }

    const hostname = url.hostname.toLowerCase();

    if (
      hostname === "localhost" ||
      hostname.endsWith(".localhost") ||
      hostname === "127.0.0.1" ||
      hostname === "::1" ||
      hostname.startsWith("10.") ||
      hostname.startsWith("192.168.") ||
      hostname.startsWith("169.254.") ||
      hostname === "0.0.0.0"
    ) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}


function findStructuredDeadline($) {
  let structuredResult = null;

  const selectors = [
    'meta[itemprop="validThrough"]',
    'meta[property="job:valid_through"]',
    'meta[name="applicationDeadline"]',
    'meta[name="deadline"]',
    'meta[property="og:expiration_time"]'
  ];

  for (const selector of selectors) {
    const value = $(selector).attr("content");
    const date = parseDate(value);

    if (date) return date;
  }

  // Check JobPosting JSON-LD data.
  $('script[type="application/ld+json"]').each((_, element) => {
    try {
      const data = JSON.parse($(element).contents().text());
      const records = Array.isArray(data) ? data : [data];

      for (const record of records) {
        const items = record["@graph"] || [record];

        for (const item of items) {
          const type = item["@type"];

          const isJobPosting =
            type === "JobPosting" ||
            (Array.isArray(type) && type.includes("JobPosting"));

          if (!isJobPosting) continue;

          const date = parseDate(item.validThrough);

          if (date) {
            structuredResult = date;
            return false;
          }
        }

        if (structuredResult) return false;
      }
    } catch {
      // Ignore malformed JSON-LD.
    }
  });

  return structuredResult;
}


function findExplicitTextDeadline($) {
  const pageText = $("body").text().replace(/\s+/g, " ");

  const month =
    "(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)";

  const datePattern =
    `(?:20\\d{2}-\\d{1,2}-\\d{1,2}|` +
    `\\d{1,2}\\s+${month}\\s+20\\d{2}|` +
    `${month}\\s+\\d{1,2}(?:st|nd|rd|th)?[,]?\\s+20\\d{2})`;

  const labelPattern =
    "(?:application deadline|apply by|applications close(?: on)?|closing date|deadline)";

  const regex = new RegExp(
    `${labelPattern}\\s*(?:is|:|-|on)?\\s*(${datePattern})`,
    "i"
  );

  const match = pageText.match(regex);

  if (!match || !match[1]) return null;

  return parseDate(match[1].replace(/(\d)(st|nd|rd|th)\b/i, "$1"));
}

let structuredResult = null;


async function extractDeadlineFromPage(applicationUrl) {
  if (!applicationUrl || !isSafePublicUrl(applicationUrl)) {
    return null;
  }

  if (deadlineCache.has(applicationUrl)) {
    return deadlineCache.get(applicationUrl);
  }

  const maxAttempts = 2;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await axios.get(applicationUrl, {
        timeout: 15000,
        maxRedirects: 3,
        maxContentLength: 2 * 1024 * 1024,
        headers: {
          "User-Agent": "OpportunityHub Internship Aggregator",
          Accept: "text/html,application/xhtml+xml"
        },
        validateStatus: status => status >= 200 && status < 400
      });

      const contentType = response.headers["content-type"] || "";

      if (!contentType.includes("text/html")) {
        deadlineCache.set(applicationUrl, null);
        return null;
      }

      const $ = cheerio.load(response.data);

      let deadline = findStructuredDeadline($);

      if (!deadline) {
        deadline = findExplicitTextDeadline($);
      }

      deadlineCache.set(applicationUrl, deadline);
      return deadline;
    } catch (error) {
      console.warn(
        `[DEADLINE CHECK] Attempt ${attempt}/${maxAttempts} failed for ${applicationUrl}: ${error.message}`
      );

      if (attempt === maxAttempts) {
        // Do not cache a network failure as a confirmed missing deadline.
        return null;
      }

      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }

  return null;
}


module.exports = {
  extractDeadlineFromPage,
  findStructuredDeadline,
  findExplicitTextDeadline
};
