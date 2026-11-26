
require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Opportunity = require("./models/Opportunity");

const opportunities = [
  {
    title: "Software Engineering Intern",
    company: "Google",
    description:
      "Work with engineers to develop and improve software products.",
    category: "Software",
    location: "Bengaluru, India",
    workMode: "Hybrid",
    type: "Internship",
    skills: ["JavaScript", "Data Structures", "Algorithms"],
    stipend: "Check official listing",
    deadline: new Date("2026-11-15"),
    applicationUrl: "https://careers.google.com/",
    sourceUrl: "https://careers.google.com/",
  },
  {
    title: "Frontend Developer Intern",
    company: "Microsoft",
    description:
      "Learn to build accessible and responsive web applications.",
    category: "Web Development",
    location: "India",
    workMode: "Hybrid",
    type: "Internship",
    skills: ["React", "JavaScript", "CSS"],
    stipend: "Check official listing",
    deadline: new Date("2026-11-30"),
    applicationUrl: "https://careers.microsoft.com/",
    sourceUrl: "https://careers.microsoft.com/",
  },
  {
    title: "Machine Learning Intern",
    company: "NVIDIA",
    description:
      "Explore machine learning and AI engineering projects.",
    category: "Artificial Intelligence",
    location: "Remote",
    workMode: "Remote",
    type: "Internship",
    skills: ["Python", "Machine Learning", "PyTorch"],
    stipend: "Check official listing",
    deadline: new Date("2026-12-10"),
    applicationUrl: "https://www.nvidia.com/en-us/about-nvidia/careers/",
    sourceUrl: "https://www.nvidia.com/en-us/about-nvidia/careers/",
  },
];

async function seedDatabase() {
  try {
    await connectDB();

    // Remove existing sample records before inserting these.
    // This is intended only for an initial development database.
    await Opportunity.deleteMany({
      sourceUrl: {
        $in: opportunities.map((item) => item.sourceUrl),
      },
    });

    const inserted = await Opportunity.insertMany(opportunities);

    console.log(`${inserted.length} sample opportunities inserted.`);
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedDatabase();