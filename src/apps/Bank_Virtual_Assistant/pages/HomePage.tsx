import { Sidebar } from "../components/Sidebar";
import { ChatArea } from "../components/ChatArea";
import { useChat } from "../hooks/useChat";

export const HomePage = () => {
  const { messages, sendMessage, clearMessages, isLoading } = useChat();

  return (
    <div className="flex-1 flex overflow-hidden">
      <Sidebar onNewChat={clearMessages} />
      <ChatArea messages={messages} onSendMessage={sendMessage} isLoading={isLoading} />
    </div>
  );
};
