import axios from 'axios';
import { apiConfig } from '@/config/amplify';
import { useAuthStore } from '@/store/authStore';

// Create axios instance with base configuration
export const api = axios.create({
  baseURL: apiConfig.baseUrl,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(async (config) => {
  const token = await useAuthStore.getState().getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  }
);

// Helper to get screenshot URL from CloudFront
export function getScreenshotUrl(key: string | undefined): string {
  if (!key) return '/placeholder-site.png';
  return `${apiConfig.cloudFrontUrl}/${key}`;
}
