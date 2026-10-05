import axiosInstance from "./axiosInstance";
import { API_ENDPOINTS } from "./endpoints";

/**
 * Get all clinic users.
 *
 * Only admins can access this endpoint.
 */
export const getUsers = async () => {
  const response = await axiosInstance.get(API_ENDPOINTS.USERS.LIST);

  return response.data;
};

/**
 * Get one user by ID.
 *
 * Only admins can access this endpoint.
 */
export const getUserById = async (userId) => {
  const response = await axiosInstance.get(API_ENDPOINTS.USERS.BY_ID(userId));

  return response.data;
};

/**
 * Create a new clinic user.
 *
 * Only admins can create users.
 */
export const createUser = async (userData) => {
  const response = await axiosInstance.post(
    API_ENDPOINTS.USERS.CREATE,
    userData,
  );

  return response.data;
};

/**
 * Update a user's name or email.
 *
 * Only admins can update users.
 */
export const updateUser = async (userId, userData) => {
  const response = await axiosInstance.put(
    API_ENDPOINTS.USERS.UPDATE(userId),
    userData,
  );

  return response.data;
};

/**
 * Change a user's role.
 *
 * Only admins can change roles.
 */
export const changeUserRole = async (userId, role) => {
  const response = await axiosInstance.put(
    API_ENDPOINTS.USERS.CHANGE_ROLE(userId),
    { role },
  );

  return response.data;
};

/**
 * Reset a user's password.
 *
 * Only admins can reset passwords.
 */
export const resetUserPassword = async (userId, password) => {
  const response = await axiosInstance.put(
    API_ENDPOINTS.USERS.RESET_PASSWORD(userId),
    { password },
  );

  return response.data;
};

/**
 * Delete a user.
 *
 * Only admins can delete users.
 */
export const deleteUser = async (userId) => {
  const response = await axiosInstance.delete(
    API_ENDPOINTS.USERS.DELETE(userId),
  );

  return response.data;
};
