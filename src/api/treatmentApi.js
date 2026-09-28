import axiosInstance from "./axiosInstance";
import { API_ENDPOINTS } from "./endpoints";

// Get all treatments.
export const getTreatments = async () => {
  const response = await axiosInstance.get(API_ENDPOINTS.TREATMENTS.LIST);

  return response.data;
};

// Get one treatment by ID.
export const getTreatmentById = async (id) => {
  const response = await axiosInstance.get(API_ENDPOINTS.TREATMENTS.BY_ID(id));

  return response.data;
};

// Get all treatments for one patient.
export const getTreatmentsByPatient = async (patientId) => {
  const response = await axiosInstance.get(
    API_ENDPOINTS.TREATMENTS.BY_PATIENT(patientId),
  );

  return response.data;
};

// Create a new treatment.
export const createTreatment = async (treatmentData) => {
  const response = await axiosInstance.post(
    API_ENDPOINTS.TREATMENTS.LIST,
    treatmentData,
  );

  return response.data;
};

// Update an existing treatment.
export const updateTreatment = async (id, treatmentData) => {
  const response = await axiosInstance.put(
    API_ENDPOINTS.TREATMENTS.BY_ID(id),
    treatmentData,
  );

  return response.data;
};

// Delete a treatment.
export const deleteTreatment = async (id) => {
  const response = await axiosInstance.delete(
    API_ENDPOINTS.TREATMENTS.BY_ID(id),
  );

  return response.data;
};
