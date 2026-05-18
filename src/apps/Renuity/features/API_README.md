# API Documentation

This document lists all the APIs needed for the Reunit application features. All APIs should be implemented according to these specifications.

## Table of Contents

- [Dashboard APIs](#dashboard-apis)
- [History APIs](#history-apis)
- [New Session APIs](#new-session-apis)

---

## Dashboard APIs

### 1. Get Dashboard Overview

**Endpoint:** `GET /api/dashboard/overview`

**Description:** Fetches dashboard overview data including KPIs, call status distribution, and call volume trends.

**Request:**

```typescript
// No request body required
```

**Response:**

```typescript
{
  kpis: {
    totalCallsTriggered: number;
    avgConversationTime: string; // Format: "03m 42s"
    pickedCallsPercentage: number;
    bookingFromCallsPercentage: number;
  }
  callStatusDistribution: Array<{
    label: string;
    value: number;
  }>;
  callTrend: Array<{
    label: string; // Format: "Day 1", "Day 2", etc.
    value: number;
  }>;
}
```

**Example Response:**

```json
{
  "kpis": {
    "totalCallsTriggered": 1240,
    "avgConversationTime": "03m 42s",
    "pickedCallsPercentage": 62,
    "bookingFromCallsPercentage": 18
  },
  "callStatusDistribution": [
    { "label": "Picked", "value": 620 },
    { "label": "Not Picked", "value": 320 },
    { "label": "Cut", "value": 180 },
    { "label": "Not Reachable", "value": 120 }
  ],
  "callTrend": [
    { "label": "Day 1", "value": 45 },
    { "label": "Day 2", "value": 52 },
    ...
  ]
}
```

---

### 2. Get Conversation Insights

**Endpoint:** `GET /api/dashboard/conversation-insights`

**Description:** Fetches conversation insights including conversation ratio, keyword heatmap, and unanswered queries.

**Request:**

```typescript
// No request body required
```

**Response:**

```typescript
{
  conversationRatio: Array<{
    label: string; // "Agent" | "Lead"
    value: number;
  }>;
  keywords: Array<{
    label: string;
    value: number;
  }>;
  unansweredQueries: Array<{
    id: string;
    question: string;
    timestamp: string; // Format: "2025-10-30 12:20"
    escalated: boolean;
  }>;
}
```

**Example Response:**

```json
{
  "conversationRatio": [
    { "label": "Agent", "value": 58 },
    { "label": "Lead", "value": 42 }
  ],
  "keywords": [
    { "label": "cabinet", "value": 40 },
    { "label": "quote", "value": 28 },
    ...
  ],
  "unansweredQueries": [
    {
      "id": "1",
      "question": "Do you provide weekend installation?",
      "timestamp": "2025-10-30 12:20",
      "escalated": false
    },
    ...
  ]
}
```

---

### 3. Get Booking Insights

**Endpoint:** `GET /api/dashboard/booking-insights`

**Description:** Fetches booking insights including booking percentage, breakdown by category, and recent bookings.

**Request:**

```typescript
// No request body required
```

**Response:**

```typescript
{
  bookingPercentage: number;
  bookingBreakdown: Array<{
    label: string; // "Demo" | "Support" | "Sales"
    value: number;
  }>;
  recentBookings: Array<{
    id: string;
    name: string;
    type: string;
    date: string; // Format: "2025-10-29"
    agent: string;
  }>;
}
```

**Example Response:**

```json
{
  "bookingPercentage": 18,
  "bookingBreakdown": [
    { "label": "Demo", "value": 42 },
    { "label": "Support", "value": 28 },
    { "label": "Sales", "value": 30 }
  ],
  "recentBookings": [
    {
      "id": "1",
      "name": "Emily Carter",
      "type": "Demo",
      "date": "2025-10-29",
      "agent": "A. Johnson"
    },
    ...
  ]
}
```

---

### 4. Get Follow-up Queue

**Endpoint:** `GET /api/dashboard/follow-ups`

**Description:** Fetches the follow-up queue with pending, scheduled, and completed follow-ups.

**Request:**

```typescript
// No request body required
```

**Response:**

```typescript
{
  followUps: Array<{
    id: string;
    name: string;
    phone: string;
    date: string; // Format: "2025-10-31"
    status: "Pending" | "Scheduled" | "Completed";
  }>;
}
```

**Example Response:**

```json
{
  "followUps": [
    {
      "id": "1",
      "name": "Alex Johnson",
      "phone": "+1 555-123-4567",
      "date": "2025-10-31",
      "status": "Pending"
    },
    ...
  ]
}
```

---

## History APIs

### 1. Get Call History

**Endpoint:** `GET /api/history/calls`

**Description:** Fetches call history entries with optional filtering and pagination.

**Request Query Parameters:**

```typescript
{
  startDate?: string; // Format: "YYYY-MM-DD" or "YYYY-MM-DD HH:mm:ss"
  endDate?: string; // Format: "YYYY-MM-DD" or "YYYY-MM-DD HH:mm:ss"
  status?: "picked" | "not picked" | "cut" | "switch" | "not reachable";
  sentiment?: "positive" | "neutral" | "negative";
  leadRating?: "hot" | "warm" | "cold";
  category?: "doors" | "panels" | "renovation" | "new house";
  limit?: number; // Default: 100
  offset?: number; // Default: 0
}
```

**Response:**

```typescript
{
  entries: Array<{
    id: string;
    name: string;
    phoneNumber: string;
    timestamp: string; // Format: "2024-03-15 10:00:00"
    status: "picked" | "not picked" | "cut" | "switch" | "not reachable";
    summary: string;
    sentiment: "positive" | "neutral" | "negative";
    leadRating: "hot" | "warm" | "cold";
    category: "doors" | "panels" | "renovation" | "new house";
    transcript: Array<{
      id: string;
      speaker: "agent" | "customer";
      message: string;
      timestamp: string; // Format: "10:00:00"
    }>;
  }>;
  total: number;
  limit: number;
  offset: number;
}
```

**Example Request:**

```
GET /api/history/calls?status=picked&limit=10&offset=0
```

**Example Response:**

```json
{
  "entries": [
    {
      "id": "1",
      "name": "John Smith",
      "phoneNumber": "+81-2999292919",
      "timestamp": "2024-03-15 10:00:00",
      "status": "picked",
      "summary": "Customer interested in kitchen cabinet refacing...",
      "sentiment": "positive",
      "leadRating": "hot",
      "category": "renovation",
      "transcript": [
        {
          "id": "1",
          "speaker": "agent",
          "message": "Hello, thank you for calling...",
          "timestamp": "10:00:00"
        },
        ...
      ]
    },
    ...
  ],
  "total": 8,
  "limit": 10,
  "offset": 0
}
```

---

### 2. Get Call Transcript

**Endpoint:** `GET /api/history/calls/:callId/transcript`

**Description:** Fetches the transcript for a specific call by call ID.

**Request Path Parameters:**

```typescript
{
  callId: string;
}
```

**Response:**

```typescript
{
  callId: string;
  transcript: Array<{
    id: string;
    speaker: "agent" | "customer";
    message: string;
    timestamp: string; // Format: "10:00:00"
  }>;
}
```

**Example Request:**

```
GET /api/history/calls/1/transcript
```

**Example Response:**

```json
{
  "callId": "1",
  "transcript": [
    {
      "id": "1",
      "speaker": "agent",
      "message": "Hello, thank you for calling Renuit Kitchen Solutions...",
      "timestamp": "10:00:00"
    },
    {
      "id": "2",
      "speaker": "customer",
      "message": "Hi, I'm interested in refacing my kitchen cabinets...",
      "timestamp": "10:00:15"
    },
    ...
  ]
}
```

---

## New Session APIs

### 1. Start Call

**Endpoint:** `POST /api/new-session/start-call`

**Description:** Initiates a new call session for the given phone number.

**Request Body:**

```typescript
{
  phoneNumber: string; // Format: "+81-2999292919" or "+1 555-123-4567"
}
```

**Response:**

```typescript
{
  callId: string;
  phoneNumber: string;
  status: "connecting" | "active" | "failed";
  timestamp: string; // ISO 8601 format
}
```

**Example Request:**

```json
{
  "phoneNumber": "+81-2999292919"
}
```

**Example Response:**

```json
{
  "callId": "call-1698765432123",
  "phoneNumber": "+81-2999292919",
  "status": "active",
  "timestamp": "2024-03-15T10:00:00.000Z"
}
```

---

### 2. Stream Call Transcript (Active Session) - Server-Sent Events (SSE)

**Endpoint:** `GET /api/new-session/calls/:callId/transcript/stream`

**Description:** Streams the transcript for an active call session in real-time using Server-Sent Events (SSE). Messages are sent as they occur during the call.

**Content-Type:** `text/event-stream`

**Request Path Parameters:**

```typescript
{
  callId: string;
}
```

**Request Query Parameters:**

```typescript
{
  phoneNumber: string;
}
```

**Response Format (SSE):**

The server sends SSE events with the following format:

```
event: message
data: {"type":"message","message":{"id":"1","speaker":"agent","message":"Hello...","timestamp":"10:00:00"}}

event: message
data: {"type":"message","message":{"id":"2","speaker":"customer","message":"Hi...","timestamp":"10:00:15"}}

event: error
data: {"type":"error","message":"Error message here"}

event: end
data: {"type":"end","message":"Stream ended"}
```

**Event Types:**

- `message` - A new transcript message has been received
- `error` - An error occurred in the stream
- `end` - The stream has ended (call completed or connection closed)
- `connected` - Connection successfully established (optional)

**Message Data Structure:**

```typescript
{
  type: "message" | "error" | "end" | "connected";
  message?: {
    id: string;
    speaker: "agent" | "customer";
    message: string;
    timestamp: string; // Format: "10:00:00"
  };
  message?: string; // Error message for error type
}
```

**Example Request:**

```
GET /api/new-session/calls/call-1698765432123/transcript/stream?phoneNumber=%2B81-2999292919
```

**Example SSE Stream:**

```
event: connected
data: {"type":"connected"}

event: message
data: {"type":"message","message":{"id":"1","speaker":"agent","message":"Hello, thank you for calling Renuit Kitchen Solutions. How can I assist you today?","timestamp":"10:00:00"}}

event: message
data: {"type":"message","message":{"id":"2","speaker":"customer","message":"Hi, I'm interested in refacing my kitchen cabinets. Can you tell me more about your services?","timestamp":"10:00:15"}}

event: message
data: {"type":"message","message":{"id":"3","speaker":"agent","message":"Absolutely! We specialize in kitchen cabinet refacing...","timestamp":"10:00:30"}}

...

event: end
data: {"type":"end"}
```

**Error Handling:**

If an error occurs, the server will send an error event:

```
event: error
data: {"type":"error","message":"Failed to process transcript"}
```

**Client Implementation:**

```javascript
const eventSource = new EventSource(
  `/api/new-session/calls/${callId}/transcript/stream?phoneNumber=${encodeURIComponent(phoneNumber)}`
);

eventSource.onmessage = (event) => {
  const data = JSON.parse(event.data);
  if (data.type === "message") {
    // Handle new transcript message
    handleNewMessage(data.message);
  }
};

eventSource.onerror = (error) => {
  // Handle connection error
  console.error("SSE error:", error);
};

eventSource.addEventListener("error", (event) => {
  const data = JSON.parse(event.data);
  // Handle error event
});

eventSource.addEventListener("end", () => {
  // Stream ended, close connection
  eventSource.close();
});
```

**Notes:**

- The SSE connection should remain open for the duration of the active call
- Messages are sent in chronological order as they occur
- The client should handle reconnection automatically if the connection drops
- The stream will automatically end when the call completes
- Use `eventSource.close()` to manually close the connection

---

### 3. Get Call Transcript (Completed Call - Alternative)

**Endpoint:** `GET /api/new-session/calls/:callId/transcript`

**Description:** Fetches the complete transcript for a completed call session (non-streaming). Use this endpoint for retrieving transcripts after a call has ended.

**Request Path Parameters:**

```typescript
{
  callId: string;
}
```

**Request Query Parameters:**

```typescript
{
  phoneNumber: string;
}
```

**Response:**

```typescript
{
  callId: string;
  phoneNumber: string;
  messages: Array<{
    id: string;
    speaker: "agent" | "customer";
    message: string;
    timestamp: string; // Format: "10:00:00"
  }>;
}
```

**Example Request:**

```
GET /api/new-session/calls/call-1698765432123/transcript?phoneNumber=%2B81-2999292919
```

**Example Response:**

```json
{
  "callId": "call-1698765432123",
  "phoneNumber": "+81-2999292919",
  "messages": [
    {
      "id": "1",
      "speaker": "agent",
      "message": "Hello, thank you for calling Renuit Kitchen Solutions...",
      "timestamp": "10:00:00"
    },
    ...
  ]
}
```

**Note:** For active calls, use the SSE endpoint (`/transcript/stream`) instead.

---

## Error Responses

All APIs should return standard error responses in the following format:

```typescript
{
  error: {
    code: string;
    message: string;
    details?: any;
  }
}
```

**Example Error Response:**

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Call history entry with id 999 not found"
  }
}
```

**Common HTTP Status Codes:**

- `200` - Success
- `400` - Bad Request (invalid parameters)
- `404` - Not Found (resource doesn't exist)
- `500` - Internal Server Error

---

## Notes

1. All timestamps should be in UTC and follow the specified formats.
2. Pagination uses `limit` and `offset` parameters. Default limit is 100, default offset is 0.
3. Filtering is optional - if not provided, all results matching the filters are returned.
4. Transcript messages are returned in chronological order.
5. Speaker types are strictly `"agent"` or `"customer"`.
6. All IDs are strings and should be unique identifiers.
7. Chart colors are mapped at the frontend based on label values. The API does not return color information.

---

## Implementation Notes

- All placeholder data currently returns mock/sample data.
- Replace placeholder functions with actual API calls to your backend.
- Ensure proper error handling for network failures and invalid responses.
- Consider implementing request cancellation for better UX.
- Add appropriate loading states and error messages in the UI.

### SSE Implementation

- **For Active Sessions**: Use Server-Sent Events (SSE) endpoint `/transcript/stream` for real-time transcript streaming
- **For Completed Calls**: Use the regular GET endpoint `/transcript` to fetch the complete transcript
- The frontend includes both `useTranscriptSSE` (production) and `useTranscriptSSESimulator` (development/testing)
- In production, replace `useTranscriptSSESimulator` with `useTranscriptSSE` in the component
- SSE connection should handle automatic reconnection with exponential backoff
- The SSE stream automatically closes when the call ends or an error occurs
