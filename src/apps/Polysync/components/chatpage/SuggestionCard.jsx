export default function SuggestionCard({ title, subtitle, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        border: "1px solid #e5e7eb",
        borderRadius: 12,
        padding: 20,
        cursor: "pointer",
        background: "#fff"
      }}
    >
      <strong>{title}</strong>
      <p style={{ color: "#6b7280" }}>{subtitle}</p>
    </div>
  );
}
