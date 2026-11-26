
const { normalizeJob } = require("./services/opportunityNormalizer");

const sampleJob = {
  title: "Software Engineering Internship",
  description: "An internship opportunity for computer science students.",
  hiringOrganization: {
    name: "Example Technologies"
  },
  jobLocation: {
    address: {
      addressLocality: "Bengaluru",
      addressCountry: "IN"
    }
  },
  datePosted: "2026-11-10",
  validThrough: "2026-12-15",
  url: "https://example.com/careers/internship",
  identifier: {
    value: "EXAMPLE-INT-001"
  },
  skills: ["Python", "JavaScript"]
};

const sampleSource = {
  id: "example",
  company: "Example Technologies",
  sourceType: "Website"
};

const result = normalizeJob(sampleJob, sampleSource);

console.log("Normalized opportunity:");
console.log(JSON.stringify(result, null, 2));

if (result && result.title && result.company && result.sourceKey) {
  console.log("\nTEST PASSED");
} else {
  console.log("\nTEST FAILED");
}
