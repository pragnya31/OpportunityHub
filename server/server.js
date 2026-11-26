
require("dotenv").config();
const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);
const savedRoutes = require("./routes/savedRoutes");
const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");
const opportunityRoutes = require("./routes/opportunityRoutes");
const authRoutes = require("./routes/AuthRoutes");
const applicationRoutes = require("./routes/applicationRoutes");

const app = express();

// Middleware must come before the routes
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

// Register API routes
app.use("/api/opportunities", opportunityRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/saved", savedRoutes);
app.use("/api/applications", applicationRoutes);

// Health check
app.get("/", (req, res) => {
  res.json({ message: "OpportunityHub API is running" });
});

async function startServer() {
  try {
    console.log("JWT_SECRET loaded:", Boolean(process.env.JWT_SECRET));
console.log("JWT_SECRET length:", process.env.JWT_SECRET?.length || 0);
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

startServer();
