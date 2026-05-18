/**
 * Dashboard React Query hooks
 * Handles all data fetching for Dashboard feature
 */

import { useQuery } from "@tanstack/react-query";
import { fetchOverview } from "../api";
import {
  BookingInsightsResponse,
  ConversationInsightsResponse,
  FollowUpResponse,
} from "../types";

/**
 * Placeholder function to fetch conversation insights data
 */
const fetchConversationInsights =
  async (): Promise<ConversationInsightsResponse> => {
    await new Promise((resolve) => setTimeout(resolve, 300));

    return {
      conversationRatio: [
        { label: "Agent", value: 58 },
        { label: "Lead", value: 42 },
      ],
      keywords: [
        { label: "cabinet", value: 40 },
        { label: "quote", value: 28 },
        { label: "schedule", value: 24 },
        { label: "refacing", value: 20 },
        { label: "finish", value: 18 },
      ],
      unansweredQueries: [
        {
          id: "1",
          question: "Do you provide weekend installation?",
          timestamp: "2025-10-30 12:20",
          escalated: false,
        },
        {
          id: "2",
          question: "What warranty do you offer?",
          timestamp: "2025-10-30 11:45",
          escalated: true,
        },
        {
          id: "3",
          question: "Can I re-use my hardware?",
          timestamp: "2025-10-29 16:10",
          escalated: false,
        },
      ],
    };
  };

/**
 * Placeholder function to fetch booking insights data
 */
// const fetchBookingInsights = async (): Promise<BookingInsightsResponse> => {
//   await new Promise((resolve) => setTimeout(resolve, 300));

//   return {
//     bookingPercentage: 18,
//     bookingBreakdown: [
//       { label: "Demo", value: 42 },
//       { label: "Support", value: 28 },
//       { label: "Sales", value: 30 },
//     ],
//     recentBookings: [
//       {
//         id: "1",
//         name: "Emily Carter",
//         type: "Demo",
//         date: "2025-10-29",
//         agent: "A. Johnson",
//       },
//       {
//         id: "2",
//         name: "Noah Patel",
//         type: "Support",
//         date: "2025-10-29",
//         agent: "S. Singh",
//       },
//       {
//         id: "3",
//         name: "Liam Chen",
//         type: "Sales",
//         date: "2025-10-28",
//         agent: "M. Garcia",
//       },
//       {
//         id: "4",
//         name: "Olivia Brown",
//         type: "Demo",
//         date: "2025-10-27",
//         agent: "T. Nguyen",
//       },
//     ],
//   };
// };

/**
 * Placeholder function to fetch follow-up queue data
 */
const fetchFollowUps = async (): Promise<FollowUpResponse> => {
  await new Promise((resolve) => setTimeout(resolve, 300));

  return {
    followUps: [
      {
        id: "1",
        name: "Alex Johnson",
        phone: "+1 555-123-4567",
        date: "2025-10-31",
        status: "Pending",
      },
      {
        id: "2",
        name: "Priya Sharma",
        phone: "+1 555-234-6789",
        date: "2025-11-01",
        status: "Scheduled",
      },
      {
        id: "3",
        name: "Mark Lee",
        phone: "+1 555-345-6789",
        date: "2025-11-02",
        status: "Pending",
      },
      {
        id: "4",
        name: "Sara Kim",
        phone: "+1 555-987-6543",
        date: "2025-11-03",
        status: "Completed",
      },
    ],
  };
};

/**
 * React Query hook for fetching dashboard overview data
 */
export const useOverview = () => {
  return useQuery({
    queryKey: ["dashboard", "overview"],
    queryFn: fetchOverview,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * React Query hook for fetching conversation insights
 */
export const useConversationInsights = () => {
  return useQuery({
    queryKey: ["dashboard", "conversation-insights"],
    queryFn: fetchConversationInsights,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * React Query hook for fetching booking insights
 * Now uses data from the overview API
 */
export const useBookingInsights = () => {
  const { data: overviewData, isLoading, error } = useOverview();

  // Transform overview data to BookingInsightsResponse format
  const bookingData: BookingInsightsResponse | undefined = overviewData
    ? {
        bookingPercentage: 0, // This is not currently in the API, keeping for backward compatibility
        bookingBreakdown: overviewData.bookingBreakdown || [],
        recentBookings: overviewData.recentBookings || [],
      }
    : undefined;

  return {
    data: bookingData,
    isLoading,
    error,
  };
};

/**
 * React Query hook for fetching follow-up queue
 */
export const useFollowUps = () => {
  return useQuery({
    queryKey: ["dashboard", "follow-ups"],
    queryFn: fetchFollowUps,
    staleTime: 2 * 60 * 1000, // 2 minutes (more frequently updated)
  });
};
