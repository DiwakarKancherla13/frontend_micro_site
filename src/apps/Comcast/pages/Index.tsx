import { useEffect, useRef, useState } from "react";
import "../styles.css";

type Msg = { role: "user" | "agent"; text: string; thinking?: boolean; error?: boolean };

const env = (import.meta as any).env || {};
const LYZR_API_KEY = env.VITE_COMCAST_LYZR_API_KEY || "sk-default-R8mTdA1p3G1v4ltH4lno957o2n3RD0jP";
const LYZR_AGENT_ID = env.VITE_COMCAST_LYZR_AGENT_ID || "69fb326e90b754fe227e5266";
const LYZR_USER_ID = env.VITE_COMCAST_LYZR_USER_ID || "kancherla.diwakar@firstsource.com";
const LYZR_API_BASE = (env.VITE_COMCAST_LYZR_API_BASE || "https://agent-prod.studio.lyzr.ai/v3").replace(/\/+$/, "");
const LYZR_CHAT_URL = `${LYZR_API_BASE}/inference/chat/`;

const sessionPrefix = "xfinity-master-orchestrator";
const newSessionId = () => {
  const uuid = typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return `${sessionPrefix}-${uuid}`;
};

function cleanAgentResponse(value: string): string {
  let text = String(value || "").replace(/\r\n/g, "\n").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\*\*/g, "").trim();
  if (!text) return "";
  const norm = (s: string) => s.trim().replace(/\s+/g, " ").toLowerCase();
  const lines: string[] = [];
  let prev = "";
  for (const line of text.split("\n")) {
    const n = norm(line);
    if (n && n === prev) continue;
    lines.push(line);
    if (n) prev = n;
  }
  text = lines.join("\n").trim();
  const compact = text.replace(/\s+/g, " ").trim();
  const half = Math.floor(compact.length / 2);
  for (let i = 1; i <= half; i++) {
    const left = compact.slice(0, i).trim();
    const right = compact.slice(i).trim();
    if (left && norm(left) === norm(right)) return left;
  }
  return text;
}

export default function ComcastIndex() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [sessionId, setSessionId] = useState(() => newSessionId());
  const taRef = useRef<HTMLTextAreaElement>(null);
  const convoRef = useRef<HTMLDivElement>(null);

  const hasMessages = messages.length > 0;

  useEffect(() => {
    if (convoRef.current) convoRef.current.scrollTop = convoRef.current.scrollHeight;
  }, [messages]);

  const resize = () => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = `${Math.min(ta.scrollHeight, 132)}px`;
  };

  async function send() {
    const message = input.trim();
    if (!message || sending) return;
    setMessages((m) => [...m, { role: "user", text: message }, { role: "agent", text: "", thinking: true }]);
    setInput("");
    setTimeout(resize, 0);
    setSending(true);
    try {
      const res = await fetch(LYZR_CHAT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json", "x-api-key": LYZR_API_KEY },
        body: JSON.stringify({
          user_id: LYZR_USER_ID,
          agent_id: LYZR_AGENT_ID,
          session_id: sessionId,
          message,
          system_prompt_variables: {},
          filter_variables: {},
        }),
      });
      const data = await res.json().catch(() => ({} as any));
      const text = cleanAgentResponse(
        data.response || data.message || data.output || data.result || data.answer || data.error || "The agent did not return a response."
      );
      setMessages((m) => {
        const copy = [...m];
        copy[copy.length - 1] = { role: "agent", text, error: !res.ok };
        return copy;
      });
    } catch (e: any) {
      setMessages((m) => {
        const copy = [...m];
        copy[copy.length - 1] = { role: "agent", text: `Unable to reach the support agent. ${e?.message || ""}`.trim(), error: true };
        return copy;
      });
    } finally {
      setSending(false);
    }
  }

  function newChat() {
    setSessionId(newSessionId());
    setMessages([]);
    setInput("");
    setTimeout(resize, 0);
  }

  return (
    <div data-app="comcast">
      <div className="app-shell">
        <header className="topbar">
          <div className="brand-area">
            <img className="brand-logo comcast-logo" src="/comcast-assets/comcast-xfinity.svg" alt="Comcast Xfinity" />
            <div className="brand-divider" aria-hidden="true" />
            <img className="brand-logo firstsource-logo" src="/comcast-assets/firstsource.svg" alt="firstsource" />
            <div className="brand-divider" aria-hidden="true" />
            <h1>Xfinity Support</h1>
          </div>
          <button className="new-chat" type="button" onClick={newChat}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M21 12a9 9 0 0 1-15.4 6.4L3 21l.7-4.1A9 9 0 0 1 12 3c2.2 0 4.2.8 5.8 2.1" />
              <path d="M21 3v6h-6" />
              <path d="M21 9a9 9 0 0 0-9-6" />
            </svg>
            <span>New Chat</span>
          </button>
        </header>
        <main className="chat-stage">
          <section className="chat-box">
            <section ref={convoRef} className={`conversation${hasMessages ? " has-messages" : ""}`} aria-live="polite">
              {!hasMessages && (
                <div className="welcome">
                  <div className="support-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <circle cx="12" cy="12" r="9" />
                      <circle cx="12" cy="12" r="3.5" />
                      <path d="M12 3v5.5" />
                      <path d="M12 15.5V21" />
                      <path d="M3 12h5.5" />
                      <path d="M15.5 12H21" />
                    </svg>
                  </div>
                  <h2>Welcome to Xfinity Support</h2>
                  <p>
                    Thank you for contacting Xfinity, you are connected with<br />
                    an expert. How may I assist you?
                  </p>
                  <div className="online">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M5 12.5a10 10 0 0 1 14 0" />
                      <path d="M8.5 16a5 5 0 0 1 7 0" />
                      <path d="M12 19h.01" />
                    </svg>
                    <span>Agent Online</span>
                  </div>
                </div>
              )}
              {messages.map((m, i) => (
                <div key={i} className={`message-row ${m.role}`}>
                  <div className={`message${m.thinking ? " thinking" : ""}${m.error ? " error-message" : ""}`}>
                    {m.thinking ? (
                      <span className="typing-dots" aria-hidden="true"><span /><span /><span /></span>
                    ) : (
                      m.text
                    )}
                  </div>
                </div>
              ))}
            </section>
            <section className="composer-panel">
              <form
                className="composer"
                onSubmit={(e) => { e.preventDefault(); send(); }}
              >
                <textarea
                  ref={taRef}
                  rows={1}
                  placeholder="Type your message..."
                  value={input}
                  onChange={(e) => { setInput(e.target.value); resize(); }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      send();
                    }
                  }}
                  disabled={sending}
                />
                <button className="send-button" type="submit" aria-label="Send message" disabled={sending}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="m22 2-7 20-4-9-9-4Z" />
                    <path d="M22 2 11 13" />
                  </svg>
                </button>
              </form>
              <p className="input-help">Press Enter to send, Shift+Enter for a new line</p>
            </section>
          </section>
        </main>
      </div>
    </div>
  );
}
