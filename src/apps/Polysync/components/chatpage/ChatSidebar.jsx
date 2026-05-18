import { useState } from "react";
import api from "../../api/client";

export default function ChatSidebar({
  chats,
  activeChat,
  onSelect,
  onNewChat,
  setChats // ✅ REQUIRED
}) {
  const [editingChatId, setEditingChatId] = useState(null);
  const [newTitle, setNewTitle] = useState("");

  const renameChat = async (chatId) => {
    if (!newTitle.trim()) return;

    await api.put(`/chats/${chatId}`, {
      chat_title: newTitle
    });

    setChats(chats.map(c =>
      c.chat_id === chatId ? { ...c, chat_title: newTitle } : c
    ));

    setEditingChatId(null);
  };

  const deleteChat = async (chatId) => {
    if (!window.confirm("Delete this chat?")) return;

    await api.delete(`/chats/${chatId}`);

    setChats(chats.filter(c => c.chat_id !== chatId));

    if (activeChat === chatId) {
      onSelect(null);
    }
  };

  return (
    <div style={{ width: 260, borderRight: "1px solid #eee", padding: 16 }}>
      <button onClick={onNewChat}>＋ New Chat</button>
      <h4 style={{ marginTop: 20 }}>Recents</h4>

      <div style={{ height: "80%", overflowY: "auto" }}>
        {chats.map(chat => (
          <div
            key={chat.chat_id}
            onClick={() => onSelect(chat.chat_id)}
            className="chat-row"
            style={{
              position: "relative",
              padding: "10px 36px 10px 10px",
              marginTop: 6,
              cursor: "pointer",
              background:
                activeChat === chat.chat_id ? "#f3f4f6" : "transparent",
              borderRadius: 6
            }}
          >
            {/* CHAT CONTENT */}
            <div>
              {editingChatId === chat.chat_id ? (
                <input
                  autoFocus
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  onBlur={() => renameChat(chat.chat_id)}
                  onKeyDown={(e) =>
                    e.key === "Enter" && renameChat(chat.chat_id)
                  }
                  style={{ width: "100%" }}
                />
              ) : (
                <>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>
                    {chat.chat_title}
                  </div>
                  <small style={{ fontSize: 11, color: "#6b7280" }}>
                    {new Date(chat.created_at).toLocaleDateString()}
                  </small>
                </>
              )}
            </div>

            {/* ACTION BUTTONS */}
            <div className="chat-actions">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setEditingChatId(chat.chat_id);
                  setNewTitle(chat.chat_title);
                }}
              >
                ✏️
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteChat(chat.chat_id);
                }}
              >
                🗑️
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
