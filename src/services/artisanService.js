import api from "./api";

// POST /api/v1/artisan/profile  (multipart/form-data)
// formData is a FormData object. Axios detects it and lets the browser
// set "Content-Type: multipart/form-data; boundary=..." automatically.
export const createArtisanProfile = async (formData) => {
  const response = await api.post("/artisan/profile", formData);
  return response.data;
};

// PUT /api/v1/artisan/profile/:id  (JSON only — see Chapter 7)
export const updateArtisanProfile = async (profileId, updates) => {
  const response = await api.put(`/artisan/profile/${profileId}`, updates);
  return response.data;
};

// GET /api/v1/artisan/profiles  (public)
export const getAllArtisanProfiles = async () => {
  const response = await api.get("/artisan/profiles");
  return response.data;
};
