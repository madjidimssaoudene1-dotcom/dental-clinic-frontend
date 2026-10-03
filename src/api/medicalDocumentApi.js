import axiosInstance from "./axiosInstance";
import { API_ENDPOINTS } from "./endpoints";

/**
 * Upload a medical document for a patient.
 *
 * FormData is used because the request contains
 * both text fields and a file.
 */
export const uploadMedicalDocument = async (
  patientId,
  file,
  title,
  description = "",
) => {
  const formData = new FormData();

  // Add document title.
  formData.append("title", title);

  // Add document description.
  formData.append("description", description);

  // Add the selected file.
  // This name must match upload.single("file")
  // in the backend route.
  formData.append("file", file);

  const response = await axiosInstance.post(
    API_ENDPOINTS.MEDICAL_DOCUMENTS.UPLOAD(patientId),
    formData,
    {
      // Override the global JSON content type.
      // The browser will automatically create the
      // correct multipart/form-data boundary.
      headers: {
        "Content-Type": undefined,
      },
    },
  );

  return response.data;
};

/**
 * Get all medical documents belonging to one patient.
 */
export const getPatientDocuments = async (patientId) => {
  const response = await axiosInstance.get(
    API_ENDPOINTS.MEDICAL_DOCUMENTS.BY_PATIENT(patientId),
  );

  return response.data;
};

/**
 * Delete one medical document.
 */
export const deleteMedicalDocument = async (documentId) => {
  const response = await axiosInstance.delete(
    API_ENDPOINTS.MEDICAL_DOCUMENTS.DELETE(documentId),
  );

  return response.data;
};
