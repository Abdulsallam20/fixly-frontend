import api from "./api";

// GET /api/v1/admin/users
export const getUsers = async () => {
  const response = await api.get("/admin/users");
  return response.data;
};

// GET /api/v1/admin/user/:id
export const getUserById = async (userId) => {
  const response = await api.get(`/admin/user/${userId}`);
  return response.data;
};

// DELETE /api/v1/admin/user/:user_id  (soft delete)
export const deleteUser = async (userId) => {
  const response = await api.delete(`/admin/user/${userId}`);
  return response.data;
};

// GET /api/v1/admin/deletedUser/:user_id
export const getDeletedUser = async (userId) => {
  const response = await api.get(`/admin/deletedUser/${userId}`);
  return response.data;
};

// PATCH /api/v1/admin/restoreUser/:user_id
export const restoreUser = async (userId) => {
  const response = await api.patch(`/admin/restoreUser/${userId}`);
  return response.data;
};
