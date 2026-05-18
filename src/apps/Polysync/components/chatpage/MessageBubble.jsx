import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function MessageBubble({ message }) {
  const isUser = message.sender === "user";

  return (
    <div
      style={{
        textAlign: isUser ? "right" : "left",
        marginBottom: 10,
      }}
    >
      <div
        style={{
          display: "inline-block",
          padding: 12,
          borderRadius: 10,
          background: isUser ? "#6366f1" : "#f3f4f6",
          color: isUser ? "#fff" : "#000",
          maxWidth: "80%",
          whiteSpace: "normal",
        }}
      >
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            p: ({ node, ...props }) => <p style={{ margin: "6px 0" }} {...props} />,
            li: ({ node, ...props }) => <li style={{ marginLeft: 16 }} {...props} />,
            h3: ({ node, ...props }) => (
              <h3 style={{ marginTop: 8, marginBottom: 4 }} {...props} />
            ),
          }}
        >
          {message.message}
        </ReactMarkdown>
      </div>
    </div>
  );
}
