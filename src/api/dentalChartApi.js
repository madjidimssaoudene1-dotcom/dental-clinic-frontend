import axiosInstance from "./axiosInstance";
import { API_ENDPOINTS } from "./endpoints";

// Get the complete dental chart for one patient.
export const getDentalChart = async (patientId) => {
  const response = await axiosInstance.get(
    API_ENDPOINTS.DENTAL_CHART.BY_PATIENT(patientId),
  );

  return response.data;
};

// Update one tooth.
export const updateTooth = async (patientId, toothNumber, toothData) => {
  const response = await axiosInstance.put(
    API_ENDPOINTS.DENTAL_CHART.UPDATE_TOOTH(patientId, toothNumber),
    toothData,
  );

  return response.data;
};
