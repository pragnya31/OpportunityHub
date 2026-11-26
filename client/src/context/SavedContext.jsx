
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import { useAuth } from "../context/AuthContext";

const SavedContext = createContext();

const API_URL = "http://localhost:5000/api/saved";

export function SavedProvider({ children }) {
  const { token } = useAuth();

  const [savedOpportunities, setSavedOpportunities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch saved opportunities from MongoDB
  useEffect(() => {
    if (!token) {
      setSavedOpportunities([]);
      return;
    }

    let cancelled = false;

    async function fetchSaved() {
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
          throw new Error(data.message || "Failed to fetch saved opportunities");
        }

        if (!cancelled) {
          const opportunities = (data.data || [])
            .filter((item) => item.opportunity)
            .map((item) => ({
              ...item.opportunity,
              id: String(item.opportunity._id),
            }));

          setSavedOpportunities(opportunities);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchSaved();

    return () => {
      cancelled = true;
    };
  }, [token]);

  // Save or remove an opportunity through the backend
  const toggleSave = async (opportunity) => {
    if (!token) {
      setError("Please log in to save opportunities.");
      return;
    }

    const opportunityId = String(
      opportunity._id || opportunity.id
    );

    if (!opportunityId || opportunityId === "undefined") {
      setError("Invalid opportunity ID.");
      return;
    }

    const alreadySaved = savedOpportunities.some(
      (item) => String(item._id || item.id) === opportunityId
    );

    setError("");

    try {
      const response = await fetch(
        `${API_URL}/${opportunityId}`,
        {
          method: alreadySaved ? "DELETE" : "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update saved opportunities");
      }

      if (alreadySaved) {
        setSavedOpportunities((current) =>
          current.filter(
            (item) => String(item._id || item.id) !== opportunityId
          )
        );
      } else {
        const savedOpportunity = data.data?.opportunity;

        if (savedOpportunity) {
          setSavedOpportunities((current) => {
            if (current.some(
              (item) => String(item._id || item.id) === opportunityId
            )) {
              return current;
            }

            return [
              ...current,
              {
                ...savedOpportunity,
                id: String(savedOpportunity._id),
              },
            ];
          });
        }
      }
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const isSaved = (id) => {
    return savedOpportunities.some(
      (item) => String(item._id || item.id) === String(id)
    );
  };

  return (
    <SavedContext.Provider
      value={{
        savedOpportunities,
        toggleSave,
        isSaved,
        loading,
        error,
      }}
    >
      {children}
    </SavedContext.Provider>
  );
}

export function useSaved() {
  return useContext(SavedContext);
}
