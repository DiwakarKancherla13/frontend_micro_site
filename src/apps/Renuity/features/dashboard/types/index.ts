/**
 * Dashboard feature types
 * Request and Response types for Dashboard APIs
 */

// KPI Data Types
export interface KPIData {
  totalCallsTriggered: number;
  avgConversationTime: string;
}

// Call Status Distribution Types
export interface CallStatusDistribution {
  label: string;
  value: number;
}

// Call Trend Types
export interface CallTrendPoint {
  label: string | null;
  value: number;
}

// Overview Response
export interface OverviewResponse {
  kpis: KPIData;
  callStatusDistribution: CallStatusDistribution[];
  callTrend: CallTrendPoint[];
  bookingBreakdown?: BookingBreakdown[];
  recentBookings?: BookingDetail[];
}

// Conversation Ratio Types
export interface ConversationRatio {
  label: string;
  value: number;
}

// Keyword Types
export interface KeywordData {
  label: string;
  value: number;
}

// Unanswered Query Types
export interface UnansweredQuery {
  id: string;
  question: string;
  timestamp: string;
  escalated: boolean;
}

// Conversation Insights Response
export interface ConversationInsightsResponse {
  conversationRatio: ConversationRatio[];
  keywords: KeywordData[];
  unansweredQueries: UnansweredQuery[];
}

// Booking Breakdown Types
export interface BookingBreakdown {
  label: string;
  value: number;
}

// Booking Detail Types
export interface BookingDetail {
  id: string;
  name: string;
  type: string;
  date: string;
  agent: string;
}

// Booking Insights Response
export interface BookingInsightsResponse {
  bookingPercentage: number;
  bookingBreakdown: BookingBreakdown[];
  recentBookings: BookingDetail[];
}

// Follow-up Types
export interface FollowUpEntry {
  id: string;
  name: string;
  phone: string;
  date: string;
  status: "Pending" | "Scheduled" | "Completed";
}

// Follow-up Response
export interface FollowUpResponse {
  followUps: FollowUpEntry[];
}

// Dashboard Complete Response
export interface DashboardResponse {
  overview: OverviewResponse;
  conversationInsights: ConversationInsightsResponse;
  bookingInsights: BookingInsightsResponse;
  followUps: FollowUpResponse;
}
