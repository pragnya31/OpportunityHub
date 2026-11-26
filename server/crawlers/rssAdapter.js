
const Parser = require("rss-parser");

const parser = new Parser({
  timeout: 15000,
  headers: {
    "User-Agent": "OpportunityHub/1.0"
  }
});

async function fetchRSS(url) {
  if (!url) {
    throw new Error("RSS feed URL is required");
  }

  try {
    const feed = await parser.parseURL(url);

    return feed.items.map((item) => ({
      title: item.title || "",
      company: item.creator || item.author || "",
      description: item.contentSnippet || item.content || "",
      link: item.link || "",
      publishedAt: item.isoDate || item.pubDate || null,
      deadline: null
    }));

  } catch (error) {
    console.error("RSS fetching failed:", error.message);
    throw error;
  }
}

module.exports = { fetchRSS };
