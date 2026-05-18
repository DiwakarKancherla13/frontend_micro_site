/**
 * API Configuration for Bank's Chat App
 */

export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || "http://localhost:8000",
  ENDPOINTS: {
    CHAT_MESSAGE: "/api/chat/message",
    NEW_SESSION: "/api/chat/new-session",
    SESSION_INFO: "/api/chat/session",
  },
  TIMEOUT: 60000, // 60 seconds
};

// Helper function to get full endpoint URL
export const getEndpointUrl = (endpoint: keyof typeof API_CONFIG.ENDPOINTS): string => {
  return `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS[endpoint]}`;
};
