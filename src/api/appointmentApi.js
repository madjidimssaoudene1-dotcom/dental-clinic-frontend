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

// Create a new staff appointment.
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

// Book an appointment as a logged-in patient.
export const bookPatientAppointment = async (appointmentData) => {
  const response = await axiosInstance.post(
    API_ENDPOINTS.APPOINTMENTS.PATIENT_BOOKING,
    appointmentData,
  );

  return response.data;
};

// Get appointments belonging to the logged-in patient.
export const getMyAppointments = async () => {
  const response = await axiosInstance.get(
    API_ENDPOINTS.APPOINTMENTS.MY_APPOINTMENTS,
  );

  return response.data;
};
