import { useApplications } from "../context/ApplicationContext";

const STATUSES = [
  "Applied",
  "Assessment",
  "Interview",
  "Offer",
  "Rejected",
  "Withdrawn",
];

function Applications() {
  const {
    applications,
    updateStatus,
    removeApplication,
    loading,
    error,
  } = useApplications();

  async function handleStatusChange(id, status) {
    try {
      await updateStatus(id, status);
    } catch (err) {
      console.error("Status update failed:", err.message);
      alert(err.message);
    }
  }

  async function handleRemove(id) {
    if (!window.confirm("Remove this application from your tracker?")) {
      return;
    }

    try {
      await removeApplication(id);
    } catch (err) {
      console.error("Remove failed:", err.message);
      alert(err.message);
    }
  }

  return (
    <main className="applications-page">
      <section className="applications-header">
        <p className="section-label">APPLICATION TRACKER</p>

        <h1>My Applications</h1>

        <p>
          Track your internship and career applications
          in one place.
        </p>
      </section>

      {loading ? (
        <p>Loading your applications...</p>
      ) : error ? (
        <p className="error-message">{error}</p>
      ) : applications.length > 0 ? (
        <div className="applications-list">
          {applications.map((application) => (
            <div
              className="application-card"
              key={application.applicationId}
            >
              <div className="application-info">
                <div className="company-logo">
                  {application.company?.charAt(0) || "O"}
                </div>

                <div>
                  <p className="company-name">
                    {application.company}
                  </p>

                  <h2>{application.title}</h2>

                  <p className="application-deadline">
                    Deadline:{" "}
                    {application.deadline
                      ? new Date(
                          application.deadline
                        ).toLocaleDateString("en-IN")
                      : "Not specified"}
                  </p>
                </div>
              </div>

              <div className="application-controls">
                <select
                  value={application.status}
                  onChange={(e) =>
                    handleStatusChange(
                      application.id,
                      e.target.value
                    )
                  }
                >
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  className="remove-application"
                  onClick={() =>
                    handleRemove(application.id)
                  }
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-applications">
          <h2>No applications yet</h2>

          <p>
            Track an opportunity to start managing
            your applications.
          </p>
        </div>
      )}
    </main>
  );
}

export default Applications;