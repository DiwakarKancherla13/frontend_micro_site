import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { FileUploader } from "@/apps/COI_Insight/components/FileUploader";
import { ResultsDashboard } from "@/apps/COI_Insight/components/ResultsDashboard";
import { HelpSheet } from "@/apps/COI_Insight/components/HelpSheet";

const BASE_URL = "https://agent-prod.studio.lyzr.ai/v3";

const getApiKey = () =>
  localStorage.getItem("COI_Insight_Api_Key") ||
  "sk-default-DtkI9RIgsWVCLOd5rLgXMzf7IpqzonYH";
const getAgentId = () =>
  localStorage.getItem("agent_id") || "69707842d6d0dcaec1116600";

function sanitizeJSONString(raw: string): string {
  let out = "";
  let inString = false;
  let escape = false;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (escape) { out += ch; escape = false; continue; }
    if (ch === "\\") { out += ch; escape = true; continue; }
    if (ch === '"') { inString = !inString; out += ch; continue; }
    if (inString) {
      if (ch === "\n") { out += "\\n"; continue; }
      if (ch === "\r") { out += "\\r"; continue; }
      if (ch === "\t") { out += "\\t"; continue; }
    }
    out += ch;
  }
  return out;
}

function tryParseJSON(text: string): Record<string, unknown> {
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const raw = (fenceMatch ? fenceMatch[1] : text).trim();
  try {
    return JSON.parse(raw);
  } catch {
    try {
      return JSON.parse(sanitizeJSONString(raw));
    } catch {
      return { raw_response: text };
    }
  }
}

const Index = () => {
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const [processing, setProcessing] = useState(false);

  const handleProcess = async (file: File) => {
    setProcessing(true);
    setData(null);
    const apiKey = getApiKey();

    try {
      toast.info("Uploading document...");
      const formData = new FormData();
      formData.append("files", file);

      const uploadRes = await fetch(`${BASE_URL}/assets/upload`, {
        method: "POST",
        headers: { "x-api-key": apiKey },
        body: formData,
      });

      if (!uploadRes.ok) throw new Error(`Upload failed (${uploadRes.status})`);
      const uploadJson = await uploadRes.json();
      const assetId = uploadJson?.results?.[0]?.asset_id;
      if (!assetId) throw new Error("No asset ID returned from upload");

      toast.info("Extracting COI data...");
      const inferRes = await fetch(`${BASE_URL}/inference/chat/`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-api-key": apiKey },
        body: JSON.stringify({
          user_id: "sujal.mahalaha@firstsource.com",
          agent_id: getAgentId(),
          session_id: "69707842d6d0dcaec1116600-pqn80oeew0o",
          message: "Extract all COI details from this document.",
          files: [{ id: assetId, name: file.name }],
        }),
      });

      if (!inferRes.ok) throw new Error(`Inference failed (${inferRes.status})`);
      const inferJson = await inferRes.json();

      const responseText =
        inferJson.response || inferJson.message || inferJson.data || JSON.stringify(inferJson);
      let parsed = typeof responseText === "string" ? tryParseJSON(responseText) : responseText;

      if (
        parsed &&
        typeof parsed === "object" &&
        typeof parsed.raw_response === "string" &&
        Object.keys(parsed).length === 1
      ) {
        parsed = tryParseJSON(parsed.raw_response);
      }

      setData(parsed);
      toast.success("COI data extracted successfully!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Processing failed");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="bg-primary px-6 py-3 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <ShieldCheck className="h-6 w-6 text-primary-foreground" />
          <h1 className="text-lg font-bold text-primary-foreground tracking-tight">
            COI Extractor
          </h1>
        </div>
        <HelpSheet />
      </header>

      <main className="flex-1 flex flex-col lg:flex-row gap-4 p-4 lg:p-6 max-w-7xl mx-auto w-full">
        <div className="w-full lg:w-80 shrink-0">
          <div className="bg-card rounded-xl border p-5 h-full shadow-sm">
            <FileUploader
              onProcess={handleProcess}
              isProcessing={processing}
              onReset={() => setData(null)}
              hasResults={data !== null}
            />
          </div>
        </div>

        <div className="flex-1 bg-card rounded-xl border p-5 shadow-sm">
          <ResultsDashboard data={data as never} />
        </div>
      </main>
    </div>
  );
};

export default Index;
