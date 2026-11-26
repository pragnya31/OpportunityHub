
require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("./config/db");
const sources = require("./config/sources");
const { runCrawler } = require("./services/crawlerEngine");

async function startCrawler() {
  try {
    const sourceId = process.env.CRAWLER_SOURCE_ID;

    if (!sourceId) {
      throw new Error("Set CRAWLER_SOURCE_ID before running the crawler.");
    }

    const source = sources.find(item => item.id === sourceId);

    if (!source) {
      throw new Error(`Unknown source ID: ${sourceId}`);
    }

    if (!source.enabled) {
      throw new Error(`Source ${sourceId} is disabled.`);
    }

    // Block sources that require permission until explicitly authorized.
    if (source.permissionRequired && source.authorized !== true) {
      throw new Error(
        `${source.company} requires verified written permission before crawling.`
      );
    }

    const urls = source.pages || (source.url ? [source.url] : []);

    if (urls.length === 0 || urls.some(url => !url)) {
      throw new Error(`No valid URLs configured for ${source.company}.`);
    }

    console.log("Connecting to MongoDB...");
    await connectDB();

    console.log("\nStarting OpportunityHub crawler...");
    console.log("Selected source:", source.company);

    const result = await runCrawler([source]);

    console.log("\nFINAL CRAWLER REPORT");
    console.log(JSON.stringify(result, null, 2));

    if (result.errors.length > 0) {
      process.exitCode = 1;
    }

  } catch (error) {
    console.error("\nCRAWLER STOPPED:", error.message);
    process.exitCode = 1;

  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

startCrawler();
