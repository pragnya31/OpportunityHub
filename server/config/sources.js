
const sources = [
  {
    id: "microsoft",
    company: "Microsoft",
    sourceType: "Website",
    method: "JSONLD",
    baseUrl: "https://careers.microsoft.com",
    careerUrl: "https://careers.microsoft.com/v2/global/en/universityinternship",
    pages: [
      "https://careers.microsoft.com/v2/global/en/universityinternship"
    ],
    enabled: false,
  },
  {
    id: "internshala",
    company: "Internshala",
    sourceType: "API",
    method: "API",
    url: process.env.INTERNSHALA_API_URL || "",
    enabled: false,
    permissionRequired: true,
  },
  {
    id: "amazon",
    company: "Amazon",
    sourceType: "Website",
    method: "JSONLD",
    baseUrl: "https://www.amazon.jobs",
    careerUrl: "https://www.amazon.jobs/en/",
    pages: ["https://www.amazon.jobs/en/"],
    enabled: false,
  },
  {
    id: "google",
    company: "Google",
    sourceType: "Website",
    method: "JSONLD",
    baseUrl: "https://careers.google.com",
    careerUrl: "https://careers.google.com/jobs/",
    pages: ["https://careers.google.com/jobs/"],
    enabled: false,
  },
  {
    id: "yubhub_engineering",
    company: "YubHub",
    sourceType: "API",
    method: "API",
    url: "https://feeds.yubhub.co/facet/internship/engineering.json",
    internshipOnly: true,
    attributionUrl: "https://yubhub.co",
    enabled: true,
  },

  // New Lever career-board sources
  {
    id: "drivetrain",
    company: "Drivetrain",
    sourceType: "API",
    method: "API",
    url: "https://api.lever.co/v0/postings/drivetrain?mode=json",
    internshipOnly: true,
    enabled: true,
  },
  {
    id: "weekday",
    company: "Weekday",
    sourceType: "API",
    method: "API",
    url: "https://api.lever.co/v0/postings/weekdayworks?mode=json",
    internshipOnly: true,
    enabled: true,
  },
  {
    id: "wing_assistant",
    company: "Wing Assistant",
    sourceType: "API",
    method: "API",
    url: "https://api.lever.co/v0/postings/getwingapp?mode=json",
    internshipOnly: true,
    enabled: true,
  },
  {
  id: "internscan_india",
  company: "InternScan India",
  sourceType: "API",
  method: "API",
  url: "https://internscan.vercel.app/in/api/active.json",
  internshipOnly: true,
  attributionUrl: "https://internscan.vercel.app",
  enabled: true,
}
];

module.exports = sources;
