import axios from "axios";
import useAuthStore from "../store/useAuthStore";

// Tagalog Comment: Kinukuha ang base URL base sa kung local development o production build ang gamit
const baseURL =
  import.meta.env.VITE_ENVIRONMENT === "local"
    ? `${import.meta.env.VITE_API_URL || 'http://localhost'}:${import.meta.env.VITE_API_PORT || '5000'}`
    : `${import.meta.env.VITE_API_URL || 'https://api.pawmera.com'}`;

// Tagalog Comment: Paggawa ng unibersal na axios instance para sa mga api requests
const API = axios.create({ baseURL });

// REQUEST INTERCEPTOR FOR AUTHORIZATION TOKENS
API.interceptors.request.use((config) => {
    // Tagalog Comment: Kinukuha ang session token mula sa Zustand auth store at inilalagay sa request header
    const token = useAuthStore.getState().token;

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

export default API;
