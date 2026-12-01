import { useCallback, useEffect, useState } from "react";
import { getAllArtisanProfiles } from "../services/artisanService";
import { getErrorMessage, isNotFound } from "../utils/errors";

// Loads GET /artisan/profiles and exposes { artisans, loading, error, refetch }.
// Each item in artisans is { artisanProfile, personalInfo }.
export default function useArtisanProfiles() {
  const [artisans, setArtisans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchArtisans = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const body = await getAllArtisanProfiles();
      setArtisans(body.data);
    } catch (err) {
      // The backend answers 404 when there are no profiles yet.
      // For the UI that simply means "an empty list", not an error.
      if (isNotFound(err)) {
        setArtisans([]);
      } else {
        setError(getErrorMessage(err, "Could not load artisans."));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchArtisans();
  }, [fetchArtisans]);

  return { artisans, loading, error, refetch: fetchArtisans };
}
