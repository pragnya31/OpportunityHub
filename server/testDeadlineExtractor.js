
const cheerio = require("cheerio");

const {
  findStructuredDeadline,
  findExplicitTextDeadline
} = require("./services/deadlineExtractor");

function test(name, result, expected) {
  if (!result) {
    console.log(`FAIL: ${name} - No date returned`);
    return;
  }

  const localDate = [
    result.getFullYear(),
    String(result.getMonth() + 1).padStart(2, "0"),
    String(result.getDate()).padStart(2, "0")
  ].join("-");

  if (localDate === expected) {
    console.log(`PASS: ${name} -> ${localDate}`);
  } else {
    console.log(`FAIL: ${name} -> Expected ${expected}, got ${localDate}`);
  }
}
function runTests() {
  console.log("\nTesting OpportunityHub deadline extraction...\n");

  // Test 1: JSON-LD JobPosting deadline
  const structuredHtml = `
    <script type="application/ld+json">
      {
        "@context": "https://schema.org",
        "@type": "JobPosting",
        "title": "Software Engineering Intern",
        "validThrough": "2027-01-15T23:59:00"
      }
    </script>
  `;

  const structuredPage = cheerio.load(structuredHtml);
  const structuredDate = findStructuredDeadline(structuredPage);

  test("JSON-LD deadline", structuredDate, "2027-01-15");

  // Test 2: Explicit deadline text
  const textHtml = `
    <html>
      <body>
        <h1>Summer Internship</h1>
        <p>Application deadline: January 20, 2027</p>
      </body>
    </html>
  `;

  const textPage = cheerio.load(textHtml);
  const textDate = findExplicitTextDeadline(textPage);

  test("Text deadline", textDate, "2027-01-20");

  // Test 3: No deadline
  const emptyPage = cheerio.load("<html><body>No closing date listed.</body></html>");

  const emptyStructured = findStructuredDeadline(emptyPage);
  const emptyText = findExplicitTextDeadline(emptyPage);

  if (!emptyStructured && !emptyText) {
    console.log("PASS: Missing deadline correctly returns null");
  } else {
    console.log("FAIL: Unexpected deadline found");
  }
}

runTests();
