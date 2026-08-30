import axiosInstance from "./axiosInstance";
import { API_ENDPOINTS } from "./endpoints";

export const getDashboardStats = async () => {
  const response = await axiosInstance.get(API_ENDPOINTS.DASHBOARD.STATS);

  return response.data;
};

export const getTodayAppointments = async () => {
  const response = await axiosInstance.get(
    API_ENDPOINTS.DASHBOARD.TODAY_APPOINTMENTS,
  );

  return response.data;
};

export const getMonthlyRevenue = async () => {
  const response = await axiosInstance.get(API_ENDPOINTS.DASHBOARD.REVENUE);

  return response.data;
};
