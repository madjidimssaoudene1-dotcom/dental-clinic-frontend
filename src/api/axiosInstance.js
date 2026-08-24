import axios from "axios";

// Create one Axios instance used by the entire application.
const axiosInstance = axios.create({
baseURL: import.meta.env.VITE_API_URL,
headers: {
    "Content-Type": "application/json",
},
});

// This interceptor runs before every request.
axiosInstance.interceptors.request.use(
(config) => {
    // Get the JWT saved after login.
    const token = localStorage.getItem("token");

    // Attach the token to protected backend requests.
    if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
},
(error) => Promise.reject(error),
);

// This interceptor handles errors returned by the backend.
axiosInstance.interceptors.response.use(
(response) => response,
(error) => {
    // A 401 response usually means the JWT is missing or expired.
    if (error.response?.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

      // Do not redirect again if the user is already on the login page.
    if (window.location.pathname !== "/login") {
        window.location.href = "/login";
    }
    }

    return Promise.reject(error);
},
);

export default axiosInstance;
