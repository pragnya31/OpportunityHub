
const axios = require("axios");
const cheerio = require("cheerio");

async function inspectMicrosoft() {
  const url =
    "https://careers.microsoft.com/v2/global/en/universityinternship";

  try {
    const response = await axios.get(url, {
      timeout: 20000,
      headers: {
        "User-Agent": "OpportunityHubBot/1.0"
      }
    });

    const $ = cheerio.load(response.data);

    console.log("\n========== RELEVANT LINKS ==========\n");

    $("a").each((_, element) => {
      const text = $(element).text().trim().replace(/\s+/g, " ");
      const href = $(element).attr("href");

      if (
        href &&
        /intern|job|career|apply|student|program/i.test(
          `${text} ${href}`
        )
      ) {
        console.log({
          text: text.slice(0, 120),
          href
        });
      }
    });

    console.log("\n========== JAVASCRIPT FILES ==========\n");

    $("script[src]").each((_, element) => {
      console.log($(element).attr("src"));
    });

    console.log("\n========== RELEVANT PAGE TEXT ==========\n");

    const pageText = $("body").text().replace(/\s+/g, " ");

    const keywords = [
      "internship",
      "university",
      "apply",
      "opportunities",
      "students"
    ];

    for (const keyword of keywords) {
      const index = pageText.toLowerCase().indexOf(keyword);

      console.log(`\n${keyword}:`);

      if (index !== -1) {
        console.log(
          pageText.slice(
            Math.max(0, index - 150),
            index + 350
          )
        );
      } else {
        console.log("Not found");
      }
    }

  } catch (error) {
    console.error("Inspection failed:", error.message);
  }
}

inspectMicrosoft();
