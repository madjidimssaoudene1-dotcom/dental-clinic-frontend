import axiosInstance from "./axiosInstance";
import { API_ENDPOINTS } from "./endpoints";

// Get all payments belonging to one patient.
export const getPaymentsByPatient = async (patientId) => {
  const response = await axiosInstance.get(
    API_ENDPOINTS.PAYMENTS.BY_PATIENT(patientId),
  );

  return response.data;
};

// Get payment history and balance for one treatment.
export const getPaymentsByTreatment = async (treatmentId) => {
  const response = await axiosInstance.get(
    API_ENDPOINTS.PAYMENTS.BY_TREATMENT(treatmentId),
  );

  return response.data;
};

// Register a new payment.
export const createPayment = async (paymentData) => {
  const response = await axiosInstance.post(
    API_ENDPOINTS.PAYMENTS.CREATE,
    paymentData,
  );

  return response.data;
};
