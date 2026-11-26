
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useApplications } from "../context/ApplicationContext";

function OpportunityDetails() {
  const { id } = useParams();

  const [opportunity, setOpportunity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [trackError, setTrackError] = useState("");
  const [tracking, setTracking] = useState(false);

  const {
    addApplication,
    isApplicationAdded,
  } = useApplications();

  useEffect(() => {
    let cancelled = false;

    const fetchOpportunity = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `http://localhost:5000/api/opportunities/${encodeURIComponent(id)}`
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to load opportunity."
          );
        }

        if (!cancelled) {
          setOpportunity({
            ...result.data,
            id: result.data._id,
            mode: result.data.workMode || "Not specified",
            skills: result.data.skills || [],
          });
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Unable to load this opportunity.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchOpportunity();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const applicationAdded = opportunity
    ? isApplicationAdded(opportunity.id)
    : false;

  const formattedDeadline = opportunity?.deadline
    ? new Date(opportunity.deadline).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      })
    : "Not specified";

  async function handleTrackApplication() {
    if (!opportunity || tracking || applicationAdded) return;

    setTracking(true);
    setTrackError("");

    try {
      await addApplication(opportunity);
    } catch (err) {
      setTrackError(err.message || "Unable to track this opportunity.");
    } finally {
      setTracking(false);
    }
  }

  if (loading) {
    return (
      <main className="details-page">
        <p>Loading opportunity details...</p>
      </main>
    );
  }

  if (error || !opportunity) {
    return (
      <main className="details-page">
        <h1>
          {error ? "Unable to load opportunity" : "Opportunity not found"}
        </h1>

        <p>{error || "This opportunity may no longer be available."}</p>

        <Link to="/explore">← Back to Explore</Link>
      </main>
    );
  }

  return (
    <main className="details-page">
      <Link to="/explore" className="back-link">
        ← Back to Explore
      </Link>

      <section className="details-card">
        <div className="details-top">
          <div className="company-logo large-logo">
            {(opportunity.company || "?").charAt(0)}
          </div>

          <div>
            <p className="company-name">{opportunity.company}</p>
            <h1>{opportunity.title}</h1>
          </div>
        </div>

        <div className="details-info">
          <div>
            <span>Location</span>
            <strong>{opportunity.location || "Not specified"}</strong>
          </div>

          <div>
            <span>Mode</span>
            <strong>{opportunity.mode}</strong>
          </div>

          <div>
            <span>Type</span>
            <strong>{opportunity.type || "Not specified"}</strong>
          </div>

          <div>
            <span>Deadline</span>
            <strong>{formattedDeadline}</strong>
          </div>
        </div>

        <div className="details-section">
          <h2>About this opportunity</h2>
          <p>
            {opportunity.description || "No description available."}
          </p>
        </div>

        <div className="details-section">
          <h2>Required Skills</h2>

          <div className="skills">
            {opportunity.skills.length > 0 ? (
              opportunity.skills.map((skill, index) => (
                <span key={`${skill}-${index}`} className="skill">
                  {skill}
                </span>
              ))
            ) : (
              <p>No specific skills listed.</p>
            )}
          </div>
        </div>

        {opportunity.attributionUrl && (
          <div className="source-attribution">
            Data provided by{" "}
            <a
              href={opportunity.attributionUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              {opportunity.sourceName || "Source"}
            </a>
          </div>
        )}

        <div className="details-actions">
          <button
            type="button"
            className="track-button"
            onClick={handleTrackApplication}
            disabled={applicationAdded || tracking}
          >
            {tracking
              ? "Adding..."
              : applicationAdded
              ? "✓ Added to Applications"
              : "+ Track Application"}
          </button>

          <a
            className="apply-button"
            href={opportunity.applicationUrl || undefined}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) => {
              if (!opportunity.applicationUrl) {
                event.preventDefault();
              }
            }}
            aria-disabled={!opportunity.applicationUrl}
            style={
              !opportunity.applicationUrl
                ? { opacity: 0.5, cursor: "not-allowed" }
                : undefined
            }
          >
            Apply Now →
          </a>
        </div>

        {trackError && (
          <p className="error-message">{trackError}</p>
        )}
      </section>
    </main>
  );
}

export default OpportunityDetails;
