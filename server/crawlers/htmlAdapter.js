
const axios = require("axios");
const cheerio = require("cheerio");

async function fetchHTML(url) {
  const response = await axios.get(url, {
    timeout: 15000,
    headers: {
      "User-Agent": "OpportunityHubBot/1.0 (internship discovery)",
      "Accept": "text/html"
    }
  });

  return cheerio.load(response.data);
}

async function extractHTMLJobs(url, selectors = {}) {
  const $ = await fetchHTML(url);

  const {
    container,
    title,
    company,
    description,
    location,
    deadline,
    link
  } = selectors;

  if (!container || !title || !link) {
    throw new Error(
      "HTML source requires container, title and link selectors"
    );
  }

  const jobs = [];

  $(container).each((_, element) => {
    const card = $(element);

    const titleText = card.find(title).first().text().trim();
    const companyText = company
      ? card.find(company).first().text().trim()
      : "";

    const descriptionText = description
      ? card.find(description).first().text().trim()
      : "";

    const locationText = location
      ? card.find(location).first().text().trim()
      : "";

    const deadlineText = deadline
      ? card.find(deadline).first().text().trim()
      : "";

    const linkElement = card.find(link).first();
    const href = linkElement.attr("href");

    if (!titleText || !href) return;

    jobs.push({
      title: titleText,
      company: companyText,
      description: descriptionText,
      location: locationText,
      deadline: deadlineText || null,
      url: new URL(href, url).href
    });
  });

  return jobs;
}

module.exports = {
  fetchHTML,
  extractHTMLJobs
};
