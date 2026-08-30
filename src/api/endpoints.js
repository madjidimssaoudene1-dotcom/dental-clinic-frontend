// Central location for backend endpoint paths.
// This prevents us from repeating route strings throughout the project.

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: "/auth/login",
  },

  DASHBOARD: {
    STATS: "/dashboard/stats",
    TODAY_APPOINTMENTS: "/dashboard/today-appointments",
    REVENUE: "/dashboard/revenue",
  },
};
