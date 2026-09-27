import axiosInstance from "./axiosInstance";
import { API_ENDPOINTS } from "./endpoints";

// Get all appointments.
// Optional filters: status and date.
export const getAppointments = async (filters = {}) => {
  const response = await axiosInstance.get(API_ENDPOINTS.APPOINTMENTS.LIST, {
    params: filters,
  });

  return response.data;
};

// Get one appointment by ID.
export const getAppointmentById = async (id) => {
  const response = await axiosInstance.get(
    API_ENDPOINTS.APPOINTMENTS.BY_ID(id),
  );

  return response.data;
};

// Create a new appointment.
export const createAppointment = async (appointmentData) => {
  const response = await axiosInstance.post(
    API_ENDPOINTS.APPOINTMENTS.LIST,
    appointmentData,
  );

  return response.data;
};

// Update an existing appointment.
export const updateAppointment = async (id, appointmentData) => {
  const response = await axiosInstance.put(
    API_ENDPOINTS.APPOINTMENTS.BY_ID(id),
    appointmentData,
  );

  return response.data;
};

// Delete an appointment.
export const deleteAppointment = async (id) => {
  const response = await axiosInstance.delete(
    API_ENDPOINTS.APPOINTMENTS.BY_ID(id),
  );

  return response.data;
};
