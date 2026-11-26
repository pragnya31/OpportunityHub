
const http = require("http");
const { acquireData } = require("./services/adapterManager");

const server = http.createServer((req, res) => {
  if (req.url === "/api") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({
      jobs: [{ title: "Manager API Internship" }]
    }));
  }

  if (req.url === "/rss") {
    res.writeHead(200, { "Content-Type": "application/rss+xml" });
    return res.end(`
      <rss version="2.0">
        <channel>
          <title>Test Feed</title>
          <item>
            <title>Manager RSS Internship</title>
            <description>Internship test</description>
            <link>http://localhost:5002/apply</link>
          </item>
        </channel>
      </rss>
    `);
  }

  if (req.url === "/jsonld") {
    res.writeHead(200, { "Content-Type": "text/html" });
    return res.end(`
      <script type="application/ld+json">
      {
        "@type": "JobPosting",
        "title": "Manager JSON-LD Internship"
      }
      </script>
    `);
  }

  if (req.url === "/html") {
    res.writeHead(200, { "Content-Type": "text/html" });
    return res.end(`
      <html>
        <head><title>Manager HTML Test</title></head>
        <body>
          <div class="job">
            <h2 class="job-title">Manager HTML Internship</h2>
            <a class="apply-link" href="http://localhost:5002/apply">
              Apply
            </a>
          </div>
        </body>
      </html>
    `);
  }

  res.writeHead(404);
  res.end();
});

async function runTests() {
  const base = "http://127.0.0.1:5002";

  try {
    for (const method of ["API", "RSS", "JSONLD", "HTML"]) {
      const options = method === "HTML"
        ? {
            selectors: {
              container: ".job",
              title: ".job-title",
              link: ".apply-link"
            }
          }
        : {};

      const result = await acquireData({
        method,
        url: `${base}/${method.toLowerCase()}`,
        ...options
      });

      console.log(`\n${method}:`);

      if (method === "HTML") {
        console.log(JSON.stringify(result, null, 2));
      } else {
        console.log(JSON.stringify(result, null, 2));
      }
    }

    console.log("\nADAPTER MANAGER TEST COMPLETED");
  } catch (error) {
    console.error("TEST FAILED:", error.message);
    process.exitCode = 1;
  } finally {
    server.close();
  }
}

server.listen(5002, "127.0.0.1", runTests);
