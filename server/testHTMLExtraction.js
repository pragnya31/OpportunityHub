
const http = require("http");
const { acquireData } = require("./services/adapterManager");

const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/html" });

  res.end(`
    <div class="job">
      <h2 class="title">AI Intern</h2>
      <p class="company">Demo Technologies</p>
      <p class="description">Work on machine learning projects.</p>
      <span class="location">Remote</span>
      <a class="apply" href="/apply/1">Apply</a>
    </div>

    <div class="job">
      <h2 class="title">Data Science Intern</h2>
      <p class="company">Example Labs</p>
      <p class="description">Work on data analytics.</p>
      <span class="location">Bengaluru</span>
      <a class="apply" href="/apply/2">Apply</a>
    </div>
  `);
});

async function runTest() {
  try {
    const jobs = await acquireData({
      method: "HTML",
      url: "http://127.0.0.1:5003/jobs",
      selectors: {
        container: ".job",
        title: ".title",
        company: ".company",
        description: ".description",
        location: ".location",
        link: ".apply"
      }
    });

    console.log(JSON.stringify(jobs, null, 2));

    console.log(
      jobs.length === 2
        ? "\nHTML EXTRACTION TEST PASSED"
        : "\nHTML EXTRACTION TEST FAILED"
    );
  } catch (error) {
    console.error(error.message);
  } finally {
    server.close();
  }
}

server.listen(5003, "127.0.0.1", runTest);
