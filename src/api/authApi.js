import axiosInstance from "./axiosInstance";
import { API_ENDPOINTS } from "./endpoints";

// Register a new patient account.
export const registerPatient = async (patientData) => {
  const response = await axiosInstance.post(
    API_ENDPOINTS.AUTH.REGISTER_PATIENT,
    patientData,
  );

  return response.data;
};
