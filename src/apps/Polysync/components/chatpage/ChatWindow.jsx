import { useEffect, useRef, useState } from "react";
import MessageBubble from "./MessageBubble";
import ChatHome from "./ChatHome";
import api from "../../api/client";

export default function ChatWindow({ chatId }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  const bottomRef = useRef(null);

  /* ------------------ LOAD MESSAGES ------------------ */
  const loadMessages = async () => {
    if (!chatId) return;

    try {
      setLoading(true);
      const res = await api.get(`/chats/${chatId}/messages`);
      setMessages(res.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMessages();
  }, [chatId]);

  /* ------------------ AUTO SCROLL ------------------ */
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  /* ------------------ SEND MESSAGE ------------------ */
  const sendMessage = async (msg) => {
    const messageToSend = msg ?? text;
    if (!messageToSend.trim()) return;

    const optimisticMessage = {
      id: `temp-${Date.now()}`,
      chat_id:chatId,
      sender: "user",
      message: messageToSend,
      created_at: new Date().toISOString(),
      temp: true
    };

    // 1️⃣ Show user message instantly
    setMessages((prev) => [...prev, optimisticMessage]);
    setText("");

    try {
      // 2️⃣ Send message to backend
      await api.post(`/chats/${chatId}/messages`, {
        message: messageToSend
      });

      // 3️⃣ Reload to get bot response
      loadMessages();
    } catch (err) {
      console.error("Failed to send message", err);
    }
  };

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
      {/* ------------------ MESSAGE AREA ------------------ */}
      <div
        style={{
          flex: 1,
          padding: 20,
          overflowY: "auto",
          background: "#fafafa"
        }}
      >
        {!loading && messages.length === 0 ? (
          <ChatHome onSelectSuggestion={sendMessage} />
        ) : (
          messages.map((m) => (
            <MessageBubble key={m.id} message={m} />
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {/* ------------------ INPUT AREA ------------------ */}
      <div
        style={{
          padding: 10,
          borderTop: "1px solid #eee",
          display: "flex",
          gap: 8,
          background: "#fff"
        }}
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Reply..."
          style={{
            flex: 1,
            padding: "10px 12px",
            borderRadius: 10,
            border: "1px solid #ddd",
            outline: "none"
          }}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        />
        <button
          onClick={() => sendMessage()}
          disabled={!text.trim()}
          style={{
            padding: "0 16px",
            borderRadius: 10,
            border: "none",
            background: "#2563eb",
            color: "#fff",
            cursor: "pointer"
          }}
        >
          ➤
        </button>
      </div>
    </div>
  );
}
