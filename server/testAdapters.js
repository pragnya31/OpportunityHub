
const http = require("http");

const { fetchAPI } = require("./crawlers/apiAdapter");
const { fetchRSS } = require("./crawlers/rssAdapter");
const { extractJSONLD } = require("./crawlers/jsonLdAdapter");
const { fetchHTML } = require("./crawlers/htmlAdapter");

const server = http.createServer((req, res) => {
  if (req.url === "/api") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({
      jobs: [{ title: "API Test Internship" }]
    }));
  }

  if (req.url === "/rss") {
    res.writeHead(200, { "Content-Type": "application/rss+xml" });
    return res.end(`
      <?xml version="1.0"?>
      <rss version="2.0">
        <channel>
          <title>Test Internships</title>
          <item>
            <title>RSS Test Internship</title>
            <description>Python internship</description>
            <link>http://localhost:5001/apply</link>
          </item>
        </channel>
      </rss>
    `);
  }

  if (req.url === "/jsonld") {
    res.writeHead(200, { "Content-Type": "text/html" });
    return res.end(`
      <html>
        <head>
          <script type="application/ld+json">
          {
            "@context": "https://schema.org",
            "@type": "JobPosting",
            "title": "JSON-LD Test Internship",
            "hiringOrganization": {
              "@type": "Organization",
              "name": "Test Company"
            }
          }
          </script>
        </head>
        <body><h1>Test Careers</h1></body>
      </html>
    `);
  }

  if (req.url === "/html") {
    res.writeHead(200, { "Content-Type": "text/html" });
    return res.end(`
      <html>
        <head><title>HTML Adapter Test</title></head>
        <body>
          <h1>Internship Listings</h1>
          <a href="/apply">Apply</a>
        </body>
      </html>
    `);
  }

  res.writeHead(404);
  res.end("Not found");
});

async function runTests() {
  const baseUrl = "http://localhost:5001";

  try {
    const api = await fetchAPI(`${baseUrl}/api`);
    console.log("API:", api.jobs?.[0]?.title || "FAILED");

    const rss = await fetchRSS(`${baseUrl}/rss`);
    console.log("RSS:", rss[0]?.title || "FAILED");

    const jsonld = await extractJSONLD(`${baseUrl}/jsonld`);
    console.log("JSON-LD:", jsonld[0]?.title || "FAILED");

    const $ = await fetchHTML(`${baseUrl}/html`);
    console.log("HTML:", $("title").text() || "FAILED");

    const passed =
      api.jobs?.[0]?.title === "API Test Internship" &&
      rss[0]?.title === "RSS Test Internship" &&
      jsonld[0]?.title === "JSON-LD Test Internship" &&
      $("title").text() === "HTML Adapter Test";

    console.log(passed ? "\nALL ADAPTER TESTS PASSED" : "\nSOME TESTS FAILED");
  } catch (error) {
    console.error("\nTEST ERROR:", error.message);
  } finally {
    server.close();
  }
}

server.listen(5001, "127.0.0.1", runTests);
