import axiosInstance from "./axiosInstance";
import { API_ENDPOINTS } from "./endpoints";

/**
 * Create a prescription for a patient.
 */
export const createPrescription = async (prescriptionData) => {
  const response = await axiosInstance.post(
    API_ENDPOINTS.PRESCRIPTIONS.CREATE,
    prescriptionData,
  );

  return response.data;
};

/**
 * Get all prescriptions belonging to one patient.
 */
export const getPatientPrescriptions = async (patientId) => {
  const response = await axiosInstance.get(
    API_ENDPOINTS.PRESCRIPTIONS.BY_PATIENT(patientId),
  );

  return response.data;
};
