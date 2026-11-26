
const { fetchAPI } = require("../crawlers/apiAdapter");
const { fetchRSS } = require("../crawlers/rssAdapter");
const { extractJSONLD } = require("../crawlers/jsonLdAdapter");
const {
  fetchHTML,
  extractHTMLJobs
} = require("../crawlers/htmlAdapter");

async function acquireData(source) {
  if (!source || !source.method || !source.url) {
    throw new Error("Source must contain method and url");
  }

  switch (source.method.toUpperCase()) {
    case "API":
      return await fetchAPI(source.url, source.options || {});

    case "RSS":
      return await fetchRSS(source.url);

    case "JSONLD":
      return await extractJSONLD(source.url);

    case "HTML":
      return await extractHTMLJobs(
        source.url,
        source.selectors || {}
      );

    case "HTML_PAGE": {
      const $ = await fetchHTML(source.url);

      return {
        title: $("title").text().trim(),
        text: $("body").text().replace(/\s+/g, " ").trim(),
        links: $("a[href]").map((_, element) => ({
          text: $(element).text().trim(),
          url: $(element).attr("href")
        })).get()
      };
    }

    default:
      throw new Error(
        `Unsupported acquisition method: ${source.method}`
      );
  }
}

module.exports = { acquireData };
