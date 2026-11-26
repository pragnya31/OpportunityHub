
import { Link } from "react-router-dom";
import { useSaved } from "../context/SavedContext";

function formatDate(dateValue) {
  if (!dateValue) return null;

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function OpportunityCard({ opportunity }) {
  const { toggleSave, isSaved } = useSaved();

  const opportunityId = opportunity._id || opportunity.id;
  const saved = isSaved(opportunityId);

  const workMode =
    opportunity.workMode || opportunity.mode || "Not specified";

  const deadline = formatDate(opportunity.deadline);
  const postedDate = formatDate(
    opportunity.openingDate || opportunity.postedDate
  );

  async function handleSave() {
    try {
      await toggleSave(opportunity);
    } catch (error) {
      console.error("Save action failed:", error.message);
    }
  }

  return (
    <div className="opportunity-card">
      <div className="card-top">
        <div className="company-logo">
          {opportunity.company?.charAt(0) || "O"}
        </div>

        <button
          type="button"
          className={`save-button ${saved ? "saved" : ""}`}
          onClick={handleSave}
          aria-label={saved ? "Remove from saved" : "Save opportunity"}
        >
          {saved ? "♥" : "♡"}
        </button>
      </div>

      <p className="company-name">{opportunity.company}</p>

      <h3 className="opportunity-title">{opportunity.title}</h3>

      <div className="opportunity-info">
        <span>📍 {opportunity.location || "Not specified"}</span>
        <span>💼 {workMode}</span>
      </div>

      <div className="skills">
        {(opportunity.skills || []).map((skill, index) => (
          <span key={`${skill}-${index}`} className="skill">
            {skill}
          </span>
        ))}
      </div>

      <div className="card-bottom">
        <div className="card-dates">
          <div>
            <small>Deadline</small>
            <p>{deadline || "Not announced"}</p>
          </div>

          <div>
            <small>Posted on</small>
            <p>{postedDate || "Not available"}</p>
          </div>
        </div>

        <Link
          to={`/opportunity/${opportunityId}`}
          className="view-button"
        >
          View Details
        </Link>
      </div>

      {opportunity.attributionUrl && (
        <div className="source-attribution">
          Data by{" "}
          <a
            href={opportunity.attributionUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {opportunity.sourceName || "Source"}
          </a>
        </div>
      )}
    </div>
  );
}

export default OpportunityCard;
