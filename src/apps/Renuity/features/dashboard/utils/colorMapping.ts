/**
 * Color mapping utility for dashboard charts
 * Maps chart data labels to colors at the frontend
 */

// Call Status Distribution Colors
export const getCallStatusColor = (label: string): string => {
  const colorMap: Record<string, string> = {
    Picked: "#124542",
    "Not Picked": "#b7c4bf",
    Cut: "#ffc107",
    "Not Reachable": "#dc3545",
    Switch: "#9c27b0",
  };

  return colorMap[label] || "#9e9e9e";
};

// Conversation Ratio Colors
export const getConversationRatioColor = (label: string): string => {
  const colorMap: Record<string, string> = {
    Agent: "#c96e31",
    Lead: "#124542",
  };

  return colorMap[label] || "#9e9e9e";
};

// Keyword Colors
export const getKeywordColor = (label: string): string => {
  const colorMap: Record<string, string> = {
    cabinet: "#b7c4bf",
    quote: "#ffc107",
    schedule: "#124542",
    refacing: "#c96e31",
    finish: "#17a2b8",
  };

  // Return mapped color or generate one based on label hash
  return colorMap[label.toLowerCase()] || generateColorFromLabel(label);
};

// Booking Breakdown Colors
export const getBookingBreakdownColor = (label: string): string => {
  const colorMap: Record<string, string> = {
    Demo: "#c96e31",
    Support: "#124542",
    Sales: "#17a2b8",
  };

  return colorMap[label] || "#9e9e9e";
};

/**
 * Generates a consistent color from a label string
 * Used as fallback for unmapped labels
 */
export const generateColorFromLabel = (label: string): string => {
  const colors = [
    "#124542",
    "#c96e31",
    "#b7c4bf",
    "#ffc107",
    "#17a2b8",
    "#dc3545",
    "#9c27b0",
    "#3f51b5",
  ];

  let hash = 0;
  for (let i = 0; i < label.length; i++) {
    hash = label.charCodeAt(i) + ((hash << 5) - hash);
  }

  return colors[Math.abs(hash) % colors.length];
};
