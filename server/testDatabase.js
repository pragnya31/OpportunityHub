
require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("./config/db");

async function testDatabase() {
  try {
    console.log("Connecting to MongoDB...");

    await connectDB();

    if (mongoose.connection.readyState === 1) {
      console.log("\nMONGODB CONNECTION SUCCESSFUL");
      console.log("Database:", mongoose.connection.name);
      console.log("Host:", mongoose.connection.host);
    } else {
      throw new Error("MongoDB connection is not ready");
    }

  } catch (error) {
    console.error("\nMONGODB CONNECTION FAILED:");
    console.error(error.message);
    process.exitCode = 1;

  } finally {
    await mongoose.disconnect();
    console.log("\nDatabase connection closed.");
  }
}

testDatabase();
