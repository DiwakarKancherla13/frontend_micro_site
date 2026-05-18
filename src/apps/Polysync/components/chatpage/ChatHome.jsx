import { useEffect, useState } from "react";
import SuggestionCard from "./SuggestionCard";
import api from "../../api/client";

export default function ChatHome({ onSelectSuggestion }) {
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    api.get("/chat-suggestions").then(res => {
      setSuggestions(res.data);
    });
  }, []);

  return (
    <div style={{ flex: 1, padding: 40 }}>
      <h2>Bank Policy Assistant</h2>
      <p>Ask me about policies and compliance</p>

      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 20,
        marginTop: 40
      }}>
         {suggestions.map((s, i) => (
          <SuggestionCard
            key={i}
            title={s.title}
            subtitle={s.subtitle}
            onClick={() => onSelectSuggestion(s.subtitle)}
          />
        ))}
      </div>
    </div>
  );
}
