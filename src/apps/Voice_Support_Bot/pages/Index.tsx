import { useState } from "react";
// @ts-ignore - JSX modules without types
import Navbar from "../components/Navbar.jsx";
// @ts-ignore
import DevicePanel from "../components/DevicePanel.jsx";
// @ts-ignore
import VoicePanel from "../components/VoicePanel.jsx";
// @ts-ignore
import CallHistory from "../components/CallHistory.jsx";
// @ts-ignore
import HowItWorks from "../components/HowItWorks.jsx";
// @ts-ignore
import { useCallHistory } from "../hooks/useCallHistory.js";
// @ts-ignore
import { generateId } from "../utils/helpers.js";
import "../styles.css";

export default function TransunionIndex() {
  const [showHIW, setShowHIW] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<any>(null);
  const { history, addCall, removeCall } = useCallHistory();

  function handleCallEnd(callMeta: any) {
    const duration = Number(callMeta?.duration || 0);
    const transcript = Array.isArray(callMeta?.transcript) ? callMeta.transcript : [];
    const preview = transcript[transcript.length - 1]?.text || "Session ended";
    addCall({
      id: generateId(),
      startedAt: Date.now() - duration * 1000,
      duration,
      device: selectedDevice?.name || null,
      preview,
      transcript,
      roomName: callMeta?.roomName || null,
    });
  }

  return (
    <div data-app="transunion" style={{ height: "100vh", width: "100%" }}>
      <div className="app">
        <Navbar onHowItWorks={() => setShowHIW(true)} />
        <div className="app-body">
          <DevicePanel selected={selectedDevice} onSelect={setSelectedDevice} />
          <VoicePanel selectedDevice={selectedDevice} onCallEnd={handleCallEnd} />
          <CallHistory history={history} onRemove={removeCall} />
        </div>
        {showHIW && <HowItWorks onClose={() => setShowHIW(false)} />}
        <footer className="app-footer">
          <span>Customer Support Demo v1.0.0</span>
        </footer>
      </div>
    </div>
  );
}
