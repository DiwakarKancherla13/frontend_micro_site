import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface LyzrRequest {
  message: string;
}

interface LyzrApiPayload {
  user_id: string;
  agent_id: string;
  session_id: string;
  message: string;
}

// Simple in-memory rate limiter (per-instance) to mitigate abuse of Lyzr API quota.
// Public endpoint by design (anonymous customer chat), so this is a defense-in-depth measure.
const RATE_LIMIT_MAX = 20; // requests
const RATE_LIMIT_WINDOW_MS = 60_000; // per minute
const MAX_MESSAGE_LENGTH = 2000;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): { allowed: boolean; retryAfter?: number } {
  const now = Date.now();
  const bucket = rateBuckets.get(ip);
  if (!bucket || bucket.resetAt < now) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true };
  }
  if (bucket.count >= RATE_LIMIT_MAX) {
    return { allowed: false, retryAfter: Math.ceil((bucket.resetAt - now) / 1000) };
  }
  bucket.count++;
  return { allowed: true };
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  // Rate limiting by client IP
  const clientIp =
    req.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
    req.headers.get('cf-connecting-ip') ||
    'unknown';
  const rl = checkRateLimit(clientIp);
  if (!rl.allowed) {
    console.warn('[customer-interaction] Rate limit exceeded for', clientIp);
    return new Response(
      JSON.stringify({ error: 'Too many requests. Please slow down.', retry_after_seconds: rl.retryAfter }),
      { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Retry-After': String(rl.retryAfter ?? 60) } }
    );
  }

  try {
    const Process_Re_Engineering_Console_Api_Key = Deno.env.get('Process_Re_Engineering_Console_Api_Key');
    
    if (!Process_Re_Engineering_Console_Api_Key) {
      console.error('Process_Re_Engineering_Console_Api_Key is not configured');
      return new Response(
        JSON.stringify({ error: 'Process_Re_Engineering_Console_Api_Key is not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Parse incoming request - support multiple field names for flexibility
    const body = await req.json();
    
    // CRITICAL: Extract user message from multiple possible field names
    const userMessage = body.userMessage || body.rawMessage || body.message;
    
    // CRITICAL: Validate message is present and non-empty
    if (!userMessage || typeof userMessage !== 'string') {
      console.error('Invalid request: message field is missing or not a string');
      return new Response(
        JSON.stringify({ error: 'Customer input missing — cannot call agent', field_received: Object.keys(body) }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    const trimmedMessage = userMessage.trim().slice(0, MAX_MESSAGE_LENGTH);
    
    if (trimmedMessage.length === 0) {
      console.error('Invalid request: message is empty after trimming');
      return new Response(
        JSON.stringify({ error: 'Customer input missing — cannot call agent (empty message)' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Processing customer interaction:', { 
      messageLength: trimmedMessage.length,
      messagePreview: trimmedMessage.substring(0, 100),
    });

    // Prepare Lyzr API payload - ALWAYS use the actual user message
    const lyzrPayload: LyzrApiPayload = {
      user_id: "service-account@app.local",
      agent_id: "695de7a328a3f341188dfad6",
      session_id: "695de7a328a3f341188dfad6-session",
      message: trimmedMessage, // CRITICAL: Send the actual user input
    };

    console.log('Calling Lyzr API with payload:', { 
      ...lyzrPayload, 
      message: trimmedMessage.substring(0, 50) + (trimmedMessage.length > 50 ? '...' : ''),
    });

    // Call Lyzr inference API
    const lyzrResponse = await fetch('https://agent-prod.studio.lyzr.ai/v3/inference/chat/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': Process_Re_Engineering_Console_Api_Key,
      },
      body: JSON.stringify(lyzrPayload),
    });

    if (!lyzrResponse.ok) {
      const errorText = await lyzrResponse.text();
      console.error('Lyzr API error:', lyzrResponse.status, errorText);
      return new Response(
        JSON.stringify({ 
          error: 'Failed to process with Lyzr agent',
          status: lyzrResponse.status,
          details: errorText 
        }),
        { status: lyzrResponse.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const lyzrData = await lyzrResponse.json();
    console.log('Lyzr API response received:', JSON.stringify(lyzrData).substring(0, 200));

    // Return the raw Lyzr response to frontend
    return new Response(
      JSON.stringify(lyzrData),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in customer-interaction function:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error occurred' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
