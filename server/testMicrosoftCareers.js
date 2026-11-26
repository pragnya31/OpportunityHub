
const axios = require("axios");
const cheerio = require("cheerio");

const baseUrl = "https://apply.careers.microsoft.com";

const allowedPages = [
  `${baseUrl}/careers`,
  `${baseUrl}/careerhub/explore/jobs`
];

async function inspectPage(url) {
  console.log("\n====================================");
  console.log("Inspecting:", url);
  console.log("====================================");

  try {
    const response = await axios.get(url, {
      timeout: 20000,
      maxRedirects: 5,
      headers: {
        "User-Agent": "OpportunityHubBot/1.0"
      }
    });

    const $ = cheerio.load(response.data);

    console.log("HTTP Status:", response.status);
    console.log("Final URL:", response.request.res.responseUrl);
    console.log("Content Type:", response.headers["content-type"]);
    console.log("Page Title:", $("title").text().trim());
    console.log("HTML Length:", response.data.length);

    console.log("\n--- JSON-LD scripts ---");
    console.log(
      $('script[type="application/ld+json"]').length
    );

    console.log("\n--- Page text preview ---");
    console.log(
      $("body").text().replace(/\s+/g, " ").trim().slice(0, 2000)
    );

    console.log("\n--- Relevant links ---");

    $("a[href]").each((_, element) => {
      const text = $(element).text().trim();
      const href = $(element).attr("href");

      if (
        /intern|job|career|apply|student/i.test(
          `${text} ${href}`
        )
      ) {
        console.log({
          text: text.slice(0, 100),
          href
        });
      }
    });

    console.log("\n--- Script files ---");

    $("script[src]").each((_, element) => {
      console.log($(element).attr("src"));
    });

  } catch (error) {
    console.log(
      "Could not inspect page:",
      error.response?.status || error.message
    );
  }
}

async function runInspection() {
  for (const url of allowedPages) {
    await inspectPage(url);
  }
}

runInspection();
