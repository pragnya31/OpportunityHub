import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import { useAuth } from "../context/AuthContext";

const ApplicationContext = createContext();

const API_URL = "http://localhost:5000/api/applications";

const APPLICATION_STATUSES = [
  "Applied",
  "Assessment",
  "Interview",
  "Offer",
  "Rejected",
  "Withdrawn",
];

export function ApplicationProvider({ children }) {
  const { token } = useAuth();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch this user's applications from MongoDB.
  useEffect(() => {
    if (!token) {
      setApplications([]);
      setError("");
      return;
    }

    let cancelled = false;

    async function fetchApplications() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(API_URL, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load applications."
          );
        }

        const formattedApplications = (data.data || [])
          .filter((item) => item.opportunity)
          .map((item) => ({
            ...item.opportunity,
            id: String(item.opportunity._id),
            applicationId: String(item._id),
            status: item.status,
            notes: item.notes || "",
            appliedAt: item.appliedAt,
          }));

        if (!cancelled) {
          setApplications(formattedApplications);
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchApplications();

    return () => {
      cancelled = true;
    };
  }, [token]);

  // Add an opportunity to the application tracker.
  const addApplication = async (opportunity) => {
    if (!token) {
      throw new Error("Please log in to track applications.");
    }

    const opportunityId = String(
      opportunity._id || opportunity.id || ""
    );

    if (!opportunityId || opportunityId === "undefined") {
      throw new Error("Invalid opportunity ID.");
    }

    const existing = applications.find(
      (item) => String(item.id) === opportunityId
    );

    if (existing) return existing;

    const response = await fetch(
      `${API_URL}/${opportunityId}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Unable to add this application."
      );
    }

    const savedApplication = data.data;
    const savedOpportunity = savedApplication.opportunity;

    const formattedApplication = {
      ...savedOpportunity,
      id: String(savedOpportunity._id),
      applicationId: String(savedApplication._id),
      status: savedApplication.status,
      notes: savedApplication.notes || "",
      appliedAt: savedApplication.appliedAt,
    };

    setApplications((current) => {
      if (
        current.some(
          (item) => String(item.id) === opportunityId
        )
      ) {
        return current;
      }

      return [...current, formattedApplication];
    });

    setError("");
    return formattedApplication;
  };

  // Update an application's status in MongoDB.
  const updateStatus = async (id, status) => {
    if (!APPLICATION_STATUSES.includes(status)) {
      throw new Error("Invalid application status.");
    }

    const application = applications.find(
      (item) => String(item.id) === String(id)
    );

    if (!application) return;

    const response = await fetch(
      `${API_URL}/${application.applicationId}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Unable to update application status."
      );
    }

    setApplications((current) =>
      current.map((item) =>
        String(item.id) === String(id)
          ? { ...item, status: data.data.status }
          : item
      )
    );
  };

  // Remove an application from MongoDB.
  const removeApplication = async (id) => {
    const application = applications.find(
      (item) => String(item.id) === String(id)
    );

    if (!application) return;

    const response = await fetch(
      `${API_URL}/${application.applicationId}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Unable to remove application."
      );
    }

    setApplications((current) =>
      current.filter(
        (item) => String(item.id) !== String(id)
      )
    );
  };

  const isApplicationAdded = (id) =>
    applications.some(
      (item) => String(item.id) === String(id)
    );

  return (
    <ApplicationContext.Provider
      value={{
        applications,
        loading,
        error,
        addApplication,
        updateStatus,
        removeApplication,
        isApplicationAdded,
      }}
    >
      {children}
    </ApplicationContext.Provider>
  );
}

export function useApplications() {
  return useContext(ApplicationContext);
}