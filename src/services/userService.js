import api from "./api";

// PUT /api/v1/auth/users/:id
// Sends only the fields the user changed (firstName, lastName, email).
export const updateUserAccount = async (userId, updates) => {
  const response = await api.put(`/auth/users/${userId}`, updates);
  return response.data;
};
