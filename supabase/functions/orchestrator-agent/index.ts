import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const LYZR_API_URL = 'https://agent-prod.studio.lyzr.ai/v3/inference/chat/';
const ORCHESTRATOR_AGENT_ID = '695dee4cdc97770fcb84ff8d';
const USER_ID = 'service-account@app.local';

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { interaction_output } = await req.json();
    
    if (!interaction_output) {
      console.error('[orchestrator-agent] Missing interaction_output');
      return new Response(
        JSON.stringify({ error: 'interaction_output is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const apiKey = Deno.env.get('Process_Re_Engineering_Console_Api_Key');
    if (!apiKey) {
      console.error('[orchestrator-agent] Process_Re_Engineering_Console_Api_Key not configured');
      return new Response(
        JSON.stringify({ error: 'API key not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const sessionId = `${ORCHESTRATOR_AGENT_ID}-session`;
    const messagePayload = JSON.stringify(interaction_output);

    console.log('[orchestrator-agent] Calling Lyzr API with interaction_output');

    const lyzrResponse = await fetch(LYZR_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
      },
      body: JSON.stringify({
        user_id: USER_ID,
        agent_id: ORCHESTRATOR_AGENT_ID,
        session_id: sessionId,
        message: messagePayload,
      }),
    });

    if (!lyzrResponse.ok) {
      const errorText = await lyzrResponse.text();
      console.error('[orchestrator-agent] Lyzr API error:', lyzrResponse.status, errorText);
      return new Response(
        JSON.stringify({ error: 'Orchestrator agent request failed', details: errorText }),
        { status: lyzrResponse.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const data = await lyzrResponse.json();
    console.log('[orchestrator-agent] Lyzr response received successfully');

    return new Response(
      JSON.stringify(data),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('[orchestrator-agent] Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
