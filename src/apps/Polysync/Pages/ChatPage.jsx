import { useEffect, useState } from "react";
import ChatSidebar from "../components/chatpage/ChatSidebar";
import ChatHome from "../components/chatpage/ChatHome";
import ChatWindow from "../components/chatpage/ChatWindow";
import api from "../api/client";
import HelpSheet from "../components/help/HelpSheet";
import { chatGuide } from "../content/pageGuides";

export default function ChatPage() {
  const USER_ID = 1;

  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    api.get(`/chats/${USER_ID}`).then((res) => {
      setChats(res.data);
    });
  }, []);

  const createNewChat = async () => {
    const res = await api.post("/chats", {
      user_id: USER_ID,
      chat_title: "New Chat",
    });
    setChats([res.data, ...chats]);
    setActiveChat(res.data.chat_id);
  };

  return (
    <div style={styles.page}>
      <div style={styles.headerRow}>
        <button style={styles.guideButton} onClick={() => setShowGuide(true)}>
          How It Works
        </button>
      </div>

      <div style={styles.chatLayout}>
        <ChatSidebar
          chats={chats}
          activeChat={activeChat}
          onSelect={setActiveChat}
          onNewChat={createNewChat}
          setChats={setChats}
        />

        {activeChat ? (
          <ChatWindow chatId={activeChat} />
        ) : (
          <ChatHome onSelectSuggestion={createNewChat} />
        )}
      </div>

      <HelpSheet
        open={showGuide}
        onClose={() => setShowGuide(false)}
        title="How Chat Assistant Works"
        subtitle="Use this page to start policy-focused conversations and revisit prior chat context."
        steps={chatGuide}
      />
    </div>
  );
}

const styles = {
  page: {
    display: "flex",
    flexDirection: "column",
    gap: 12,
    height: "84vh",
  },
  headerRow: {
    display: "flex",
    justifyContent: "flex-end",
  },
  guideButton: {
    border: "1px solid #0f766e",
    background: "#ecfeff",
    color: "#115e59",
    padding: "8px 14px",
    borderRadius: 10,
    cursor: "pointer",
    fontWeight: 600,
  },
  chatLayout: {
    display: "flex",
    minHeight: 0,
    flex: 1,
  },
};
