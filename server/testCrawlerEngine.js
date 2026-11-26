
const http = require("http");
const { runCrawler } = require("./services/crawlerEngine");

const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/html" });

  res.end(`
    <div class="job">
      <h2 class="title">AI/ML Test Internship</h2>
      <p class="company">Demo Technologies</p>
      <p class="description">
        Internship opportunity for students interested in machine learning.
      </p>
      <span class="location">Remote</span>
      <a class="apply" href="/apply">Apply</a>
    </div>
  `);
});

async function runTest() {
  try {
    const testSources = [
      {
        id: "local-test",
        company: "Demo Technologies",
        sourceType: "Website",
        method: "HTML",
        pages: ["http://127.0.0.1:5004/jobs"],
        selectors: {
          container: ".job",
          title: ".title",
          company: ".company",
          description: ".description",
          location: ".location",
          link: ".apply"
        },
        enabled: true,
        internshipOnly: true
      }
    ];

    // Fake importer: counts records but does not connect to MongoDB.
    const fakeImporter = async (jobs) => {
      console.log("\nNormalized records:");
      console.log(JSON.stringify(jobs, null, 2));

      return {
        inserted: jobs.length,
        updated: 0,
        skipped: 0,
        errors: []
      };
    };

    const result = await runCrawler(testSources, fakeImporter);

    console.log(
      result.extracted === 1 && result.normalized === 1
        ? "\nFULL CRAWLER TEST PASSED"
        : "\nFULL CRAWLER TEST FAILED"
    );

  } catch (error) {
    console.error("Crawler test failed:", error.message);
  } finally {
    server.close();
  }
}

server.listen(5004, "127.0.0.1", runTest);
