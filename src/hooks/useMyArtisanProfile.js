import useArtisanProfiles from "./useArtisanProfiles";
import useAuth from "./useAuth";

// The backend has no "get my profile" endpoint. We load all profiles and
// pick the one whose user_id matches the logged-in user's userId.
export default function useMyArtisanProfile() {
  const { user } = useAuth();
  const { artisans, loading, error, refetch } = useArtisanProfiles();

  const myArtisan =
    artisans.find((item) => item.artisanProfile.user_id === user?.userId) || null;

  return { myArtisan, loading, error, refetch };
}
