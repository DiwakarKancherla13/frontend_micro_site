/**
 * API functions for fetching dashboard data
 */

import { OverviewResponse } from "./types";

const API_BASE_URL = import.meta.env.VITE_RENUITY_API_BASE_URL || "";

/**
 * Fetches dashboard overview data from API
 *
 * Expected API Response Structure:
 * GET /api/dashboard/overview
 *
 * Response:
 * {
 *   "kpis": {
 *     "totalCallsTriggered": number,
 *     "avgConversationTime": string
 *   },
 *   "callStatusDistribution": [
 *     {
 *       "label": string,
 *       "value": number
 *     }
 *   ],
 *   "callTrend": [
 *     {
 *       "label": string | null,
 *       "value": number
 *     }
 *   ],
 *   "bookingBreakdown": [  // Optional - for Booking Category Breakdown chart
 *     {
 *       "label": string,
 *       "value": number
 *     }
 *   ],
 *   "recentBookings": [  // Optional - for Recent Bookings table
 *     {
 *       "id": string,
 *       "name": string,
 *       "type": string,
 *       "date": string,
 *       "agent": string
 *     }
 *   ]
 * }
 */
export const fetchOverview = async (): Promise<OverviewResponse> => {
  // Validate API base URL is configured
  if (!API_BASE_URL) {
    throw new Error(
      "API base URL is not configured. Please check your environment variables."
    );
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/dashboard/overview`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      let errorMessage = `Failed to fetch dashboard overview: ${response.statusText}`;

      try {
        const errorData = await response.json();
        if (errorData.message) {
          errorMessage = errorData.message;
        } else if (errorData.error) {
          errorMessage = errorData.error;
        }
      } catch {
        // If response is not JSON, use default error message
        if (response.status === 404) {
          errorMessage =
            "API endpoint not found. Please check the configuration.";
        } else if (response.status === 500) {
          errorMessage = "Server error. Please try again later.";
        } else if (response.status === 401 || response.status === 403) {
          errorMessage =
            "Authentication failed. Please check your credentials.";
        } else if (response.status >= 400 && response.status < 500) {
          errorMessage = "Invalid request. Please check your input.";
        }
      }

      throw new Error(errorMessage);
    }

    const data: OverviewResponse = await response.json();

    return data;
  } catch (err) {
    // Handle network errors and other fetch failures
    if (err instanceof TypeError && err.message.includes("fetch")) {
      // Network error - could be CORS, offline, or server unreachable
      const isOffline = typeof navigator !== "undefined" && !navigator.onLine;
      const isLocalhost =
        API_BASE_URL.includes("localhost") ||
        API_BASE_URL.includes("127.0.0.1");

      let errorMessage: string;

      if (isOffline) {
        errorMessage =
          "You are offline. Please check your internet connection.";
      } else if (isLocalhost) {
        errorMessage =
          "Unable to connect to the server. Please ensure the API server is running.";
      } else {
        errorMessage =
          "Unable to connect to the server. Please check your network connection and try again.";
      }

      throw new Error(errorMessage);
    }

    // Re-throw if it's already an Error with a message
    if (err instanceof Error) {
      throw err;
    }

    // Handle unknown errors
    throw new Error("An unexpected error occurred. Please try again.");
  }
};
