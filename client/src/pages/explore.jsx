import { useEffect, useState } from "react";
import OpportunityCard from "../components/OpportunityCard";

function Explore() {
  const [opportunities, setOpportunities] = useState([]);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("All");
  const [mode, setMode] = useState("All");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch opportunities from the backend API
  useEffect(() => {
    const fetchOpportunities = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "http://localhost:5000/api/opportunities"
        );

        if (!response.ok) {
          throw new Error("Failed to fetch opportunities.");
        }

        const result = await response.json();

        if (!result.success) {
          throw new Error("The server could not load opportunities.");
        }

        // Normalize MongoDB data for the existing frontend components
        const normalizedOpportunities = result.data.map((opportunity) => ({
          ...opportunity,
          id: opportunity._id,
          mode: opportunity.workMode || "Not specified",
          skills: opportunity.skills || [],
        }));

        setOpportunities(normalizedOpportunities);
      } catch (err) {
        setError(
          "Unable to load opportunities. Please check whether the backend server is running."
        );
        console.error("Error fetching opportunities:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOpportunities();
  }, []);

  // Search and filter opportunities
  const filteredOpportunities = opportunities.filter((opportunity) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      (opportunity.title || "").toLowerCase().includes(searchText) ||
      (opportunity.company || "").toLowerCase().includes(searchText) ||
      opportunity.skills.some((skill) =>
        skill.toLowerCase().includes(searchText)
      );

    const matchesLocation =
      location === "All" ||
      (opportunity.location || "")
        .toLowerCase()
        .includes(location.toLowerCase());

    const matchesMode =
      mode === "All" || opportunity.mode === mode;

    return matchesSearch && matchesLocation && matchesMode;
  });

  return (
    <>
      

      <main className="explore-page">
        <section className="explore-header">
          <p className="section-label">DISCOVER</p>

          <h1>Explore Opportunities</h1>

          <p>
            Search and discover internships, programs and career
            opportunities from different sources.
          </p>
        </section>

        <section className="filters">
          <input
            type="text"
            placeholder="Search by role, company or skill..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          >
            <option value="All">All Locations</option>
            <option value="Bengaluru">Bengaluru</option>
            <option value="Hyderabad">Hyderabad</option>
            <option value="Ahmedabad">Ahmedabad</option>
            <option value="Remote">Remote</option>
          </select>

          <select
            value={mode}
            onChange={(e) => setMode(e.target.value)}
          >
            <option value="All">All Modes</option>
            <option value="Remote">Remote</option>
            <option value="Hybrid">Hybrid</option>
            <option value="On-site">On-site</option>
          </select>
        </section>

        <section className="explore-results">
          <div className="results-header">
            <h2>
              {loading
                ? "Loading opportunities..."
                : `${filteredOpportunities.length} Opportunities`}
            </h2>
          </div>

          {loading ? (
            <p>Fetching opportunities from the database...</p>
          ) : error ? (
            <div className="no-results">
              <h3>Something went wrong</h3>
              <p>{error}</p>
              <button onClick={() => window.location.reload()}>
                Try Again
              </button>
            </div>
          ) : filteredOpportunities.length > 0 ? (
            <div className="opportunity-grid">
              {filteredOpportunities.map((opportunity) => (
                <OpportunityCard
                  key={opportunity.id}
                  opportunity={opportunity}
                />
              ))}
            </div>
          ) : (
            <div className="no-results">
              <h3>No opportunities found</h3>
              <p>Try changing your search or filters.</p>
            </div>
          )}
        </section>
      </main>
    </>
  );
}

export default Explore;