import axiosInstance from "./axiosInstance";
import { API_ENDPOINTS } from "./endpoints";

export const getPatients = async (search = "") => {
const response = await axiosInstance.get(API_ENDPOINTS.PATIENTS.LIST, {
    params: search ? { search } : {},
});

return response.data;
};

export const getPatientById = async (id) => {
const response = await axiosInstance.get(API_ENDPOINTS.PATIENTS.BY_ID(id));

return response.data;
};

export const getCompletePatientRecord = async (id) => {
const response = await axiosInstance.get(
    API_ENDPOINTS.PATIENTS.FULL_RECORD(id),
);

return response.data;
};

export const createPatient = async (patientData) => {
const response = await axiosInstance.post(
    API_ENDPOINTS.PATIENTS.LIST,
    patientData,
);

return response.data;
};

export const updatePatient = async (id, patientData) => {
const response = await axiosInstance.put(
    API_ENDPOINTS.PATIENTS.BY_ID(id),
    patientData,
);

return response.data;
};

export const deletePatient = async (id) => {
const response = await axiosInstance.delete(API_ENDPOINTS.PATIENTS.BY_ID(id));

return response.data;
};
