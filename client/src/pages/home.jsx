
import { useEffect, useState } from "react";
import OpportunityCard from "../components/OpportunityCard";

const API_URL = "http://localhost:5000/api/opportunities";

function Home() {
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function fetchOpportunities() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error(
            `Failed to fetch opportunities. Status: ${response.status}`
          );
        }

        const result = await response.json();

        // Support common API response formats.
        const records = Array.isArray(result)
          ? result
          : Array.isArray(result.opportunities)
          ? result.opportunities
          : Array.isArray(result.data)
          ? result.data
          : Array.isArray(result.data?.opportunities)
          ? result.data.opportunities
          : [];

        if (isMounted) {
          setOpportunities(records);
        }
      } catch (err) {
        console.error("Opportunity fetch error:", err);

        if (isMounted) {
          setError(err.message || "Unable to load opportunities.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchOpportunities();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredOpportunities = opportunities.filter((opportunity) => {
    const searchText = search.trim().toLowerCase();

    if (!searchText) return true;

    return [
      opportunity.title,
      opportunity.company,
      opportunity.description,
      opportunity.category,
      opportunity.location,
      ...(opportunity.skills || [])
    ]
      .filter(Boolean)
      .some((value) =>
        String(value).toLowerCase().includes(searchText)
      );
  });

  return (
    <main>
      <section className="hero">
        <p className="hero-label">
          YOUR INTERNSHIP DISCOVERY PLATFORM
        </p>

        <h1>
          Find opportunities
          <br />
          before they're gone.
        </h1>

        <p className="hero-description">
          Discover internships, open-source programs,
          fellowships and more — all in one place.
        </p>

        <div className="search-container">
          <input
            type="text"
            placeholder="Search internships, companies, skills..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <button type="button">
            Search
          </button>
        </div>
      </section>

      <section className="feed">
        <div className="feed-header">
          <div>
            <p className="section-label">DISCOVER</p>
            <h2>Trending Opportunities</h2>
            <p>
              {loading
                ? "Loading opportunities..."
                : `${filteredOpportunities.length} opportunities found`}
            </p>
          </div>

          <button className="filter-button" type="button">
            Filters
          </button>
        </div>

        <div className="category-bar">
          <button type="button" onClick={() => setSearch("")}>All</button>
          <button type="button" onClick={() => setSearch("Software")}>Software</button>
          <button type="button" onClick={() => setSearch("AI")}>AI / ML</button>
          <button type="button" onClick={() => setSearch("Data Science")}>Data Science</button>
          <button type="button" onClick={() => setSearch("Remote")}>Remote</button>
          <button type="button" onClick={() => setSearch("Research")}>Research</button>
        </div>

        <div className="opportunity-grid">
          {loading && (
            <p>Loading internships from OpportunityHub...</p>
          )}

          {!loading && error && (
            <p className="error-message">
              {error}
            </p>
          )}

          {!loading && !error && filteredOpportunities.length === 0 && (
            <p>
              No opportunities found. Try another search.
            </p>
          )}

          {!loading && !error && filteredOpportunities.map((opportunity) => (
            <OpportunityCard
              key={opportunity._id || opportunity.id}
              opportunity={opportunity}
            />
          ))}
        </div>
      </section>
    </main>
  );
}

export default Home;
