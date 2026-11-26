
import OpportunityCard from "../components/OpportunityCard";
import { useSaved } from "../context/SavedContext";

function Saved() {
  const {
    savedOpportunities,
    loading,
    error,
  } = useSaved();

  return (
    <main className="saved-page">
      <section className="saved-header">
        <p className="section-label">YOUR COLLECTION</p>
        <h1>Saved Opportunities</h1>
        <p>
          Keep track of opportunities you want to explore later.
        </p>
      </section>

      {loading ? (
        <p>Loading your saved opportunities...</p>
      ) : error ? (
        <p className="error-message">{error}</p>
      ) : savedOpportunities.length > 0 ? (
        <div className="opportunity-grid">
          {savedOpportunities.map((opportunity) => (
            <OpportunityCard
              key={opportunity._id || opportunity.id}
              opportunity={opportunity}
            />
          ))}
        </div>
      ) : (
        <div className="empty-saved">
          <h2>No saved opportunities</h2>
          <p>
            Save opportunities you are interested in and
            they will appear here.
          </p>
        </div>
      )}
    </main>
  );
}

export default Saved;
