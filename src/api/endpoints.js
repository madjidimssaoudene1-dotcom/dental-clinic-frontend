// Central location for backend endpoint paths.
// This prevents us from repeating route strings throughout the project.

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: "/auth/login",
    REGISTER_PATIENT: "/auth/register/patient",
  },

  DASHBOARD: {
    STATS: "/dashboard/stats",
    TODAY_APPOINTMENTS: "/dashboard/today-appointments",
    REVENUE: "/dashboard/revenue",
  },

  PATIENTS: {
    LIST: "/patients",
    BY_ID: (id) => `/patients/${id}`,
    FULL_RECORD: (id) => `/patients/${id}/full-record`,
  },

  APPOINTMENTS: {
    LIST: "/appointments",
    BY_ID: (id) => `/appointments/${id}`,
    PATIENT_BOOKING: "/appointments/patient-booking",
    MY_APPOINTMENTS: "/appointments/my-appointments",
  },

  TREATMENTS: {
    LIST: "/treatments",
    BY_ID: (id) => `/treatments/${id}`,
    BY_PATIENT: (patientId) => `/treatments/patient/${patientId}`,
  },

  PAYMENTS: {
    BY_PATIENT: (patientId) => `/payments/patient/${patientId}`,
    BY_TREATMENT: (treatmentId) => `/payments/treatment/${treatmentId}`,
    CREATE: "/payments",
  },

  DENTAL_CHART: {
    BY_PATIENT: (patientId) => `/dental-chart/patient/${patientId}`,
    UPDATE_TOOTH: (patientId, toothNumber) =>
      `/dental-chart/patient/${patientId}/tooth/${toothNumber}`,
  },

  PRESCRIPTIONS: {
    CREATE: "/prescriptions",
    BY_PATIENT: (patientId) => `/prescriptions/patient/${patientId}`,
  },

  MEDICAL_DOCUMENTS: {
    UPLOAD: (patientId) => `/uploads/patient/${patientId}`,
    BY_PATIENT: (patientId) => `/uploads/patient/${patientId}`,
    DELETE: (id) => `/uploads/${id}`,
  },

  USERS: {
    LIST: "/users",
    CREATE: "/users",
    BY_ID: (id) => `/users/${id}`,
    UPDATE: (id) => `/users/${id}`,
    CHANGE_ROLE: (id) => `/users/${id}/role`,
    RESET_PASSWORD: (id) => `/users/${id}/password`,
    DELETE: (id) => `/users/${id}`,
  },
};
