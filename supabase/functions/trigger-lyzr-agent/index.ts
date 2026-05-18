import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

function parseAgentResponse(response: string) {
  const result: {
    customerEmail: string | null;
    customerName: string | null;
    threadId: string | null;
    status: string;
    currentPlan: string | null;
    planPrice: number | null;
    startYear: string | null;
    offerSent: boolean;
    offerAccepted: boolean;
    subject: string | null;
  } = {
    customerEmail: null,
    customerName: null,
    threadId: null,
    status: "open",
    currentPlan: null,
    planPrice: null,
    startYear: null,
    offerSent: false,
    offerAccepted: false,
    subject: null,
  };

  const emailMatch = response.match(/[\w.-]+@[\w.-]+\.\w+/);
  if (emailMatch) result.customerEmail = emailMatch[0];

  const nameMatch = response.match(/\*\*(?:Customer|Name):\*\*\s*\*?\*?([^*()\n]+)/i)
    || response.match(/Customer:\s*\*\*([^*]+)\*\*/i);
  if (nameMatch) result.customerName = nameMatch[1].trim();

  const threadIdMatch = response.match(/Thread\s*(?:ID)?[:\s]*([0-9a-f]{16,})/i);
  if (threadIdMatch) result.threadId = threadIdMatch[1];

  if (/waiting.?customer|awaiting\s+customer/i.test(response)) {
    result.status = "waiting_customer";
  } else if (/retained|accepted/i.test(response) && /confirm/i.test(response)) {
    result.status = "retained";
  } else if (/cancelled|cancellation\s+confirmed/i.test(response)) {
    result.status = "cancelled";
  } else if (/no\s+(?:unread|new)\s+emails|all\s+clear|no\s+action/i.test(response)) {
    result.status = "no_action";
  }

  const planMatch = response.match(/(?:Current\s+)?Plan[:\s]*\*?\*?(\w+)\s*plan/i);
  if (planMatch) result.currentPlan = planMatch[1];

  const priceMatch = response.match(/\$(\d+(?:\.\d+)?)\s*\/?\s*year/i);
  if (priceMatch) result.planPrice = parseFloat(priceMatch[1]);

  const yearMatch = response.match(/(?:Subscription\s+Start|since)[:\s]*(?:January|February|March|April|May|June|July|August|September|October|November|December)?\s*\d{0,2},?\s*(\d{4})/i);
  if (yearMatch) result.startYear = yearMatch[1];

  if (/(?:loyalty\s+discount|retention\s+offer|discount\s+offer|offer\s+sent|response\s+sent)/i.test(response)) {
    result.offerSent = true;
  }

  if (/(?:accept|accepted)/i.test(response) && result.offerSent && result.status === "retained") {
    result.offerAccepted = true;
  }

  if (/cancellation.*price.*competitor|price.*cancellation/i.test(response)) {
    result.subject = "Cancellation + Price Concern";
  } else if (/cancellation/i.test(response)) {
    result.subject = "Cancellation Request";
  } else if (/price\s+concern|pricing/i.test(response)) {
    result.subject = "Price Negotiation";
  }

  return result;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const lyzrApiKey = Deno.env.get("Customer_Retention_Api_Key");
    if (!lyzrApiKey) {
      return new Response(
        JSON.stringify({ error: "LYZR API key not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const lyzrResponse = await fetch(
      "https://agent-prod.studio.lyzr.ai/v3/inference/chat/",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": lyzrApiKey,
        },
        body: JSON.stringify({
          user_id: "manju.subramani@firstsource.com",
          agent_id: "699e982100baaa98ce3f1815",
          session_id: "699e982100baaa98ce3f1815-wa4nvyaly5r",
          message:
            "Please check my unread emails for subscription cancellation or switching intent, query customer details from DB, and reply with the correct loyalty discount in the same thread.",
        }),
      }
    );

    const lyzrData = await lyzrResponse.json();
    console.log("LYZR Response:", JSON.stringify(lyzrData));

    const agentResponse = lyzrData?.response || lyzrData?.message || JSON.stringify(lyzrData);
    const now = new Date().toISOString();

    const parsed = parseAgentResponse(typeof agentResponse === "string" ? agentResponse : JSON.stringify(agentResponse));
    console.log("Parsed data:", JSON.stringify(parsed));

    const threadId = parsed.threadId || `thread-${Date.now()}`;

    await supabase.from("email_activity").insert({
      thread_id: threadId,
      sender: "LYZR Agent",
      recipient: parsed.customerEmail || "System",
      subject: parsed.subject || "Agent Execution",
      message: typeof agentResponse === "string" ? agentResponse : JSON.stringify(agentResponse),
      timestamp: now,
      direction: "outgoing",
    });

    if (parsed.customerEmail && parsed.status !== "no_action") {
      const { data: existingThread } = await supabase
        .from("threads")
        .select("*")
        .eq("thread_id", threadId)
        .maybeSingle();

      if (existingThread) {
        await supabase
          .from("threads")
          .update({
            status: parsed.status,
            offer_sent: parsed.offerSent || existingThread.offer_sent,
            offer_accepted: parsed.offerAccepted || existingThread.offer_accepted,
            last_updated: now,
            subject: parsed.subject || existingThread.subject,
          })
          .eq("thread_id", threadId);
      } else {
        await supabase.from("threads").insert({
          thread_id: threadId,
          customer_email: parsed.customerEmail,
          status: parsed.status,
          offer_sent: parsed.offerSent,
          offer_accepted: parsed.offerAccepted,
          cancelled: parsed.status === "cancelled",
          last_updated: now,
          start_year: parsed.startYear,
          current_plan: parsed.currentPlan,
          plan_price: parsed.planPrice,
          subject: parsed.subject,
        });
      }
    }

    const { data: metricsRow } = await supabase
      .from("system_metrics")
      .select("*")
      .limit(1)
      .maybeSingle();

    const { count: totalTickets } = await supabase
      .from("threads")
      .select("*", { count: "exact", head: true });

    const { count: totalRetained } = await supabase
      .from("threads")
      .select("*", { count: "exact", head: true })
      .eq("status", "retained");

    const { count: totalCancelled } = await supabase
      .from("threads")
      .select("*", { count: "exact", head: true })
      .eq("status", "cancelled");

    const { count: totalDiscounts } = await supabase
      .from("threads")
      .select("*", { count: "exact", head: true })
      .eq("offer_sent", true)
      .eq("offer_accepted", true)
      .neq("status", "cancelled");

    const metricsUpdate = {
      total_tickets: totalTickets || 0,
      total_retained: totalRetained || 0,
      total_cancelled: totalCancelled || 0,
      total_discounts: totalDiscounts || 0,
      last_updated: now,
    };

    if (metricsRow) {
      await supabase
        .from("system_metrics")
        .update(metricsUpdate)
        .eq("id", metricsRow.id);
    } else {
      await supabase.from("system_metrics").insert(metricsUpdate);
    }

    return new Response(
      JSON.stringify({
        success: true,
        agent_response: agentResponse,
        parsed_data: parsed,
        timestamp: now,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error triggering LYZR agent:", error);
    return new Response(
      JSON.stringify({ error: (error as Error).message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
