function StatCard({
  title,
  value,
  subtitle,
  footer,
  valueColor = "#020617",
  icon,
}) {
  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <span style={styles.title}>{title}</span>
        {icon && <span>{icon}</span>}
      </div>

      <div style={{ ...styles.value, color: valueColor }}>
        {value}
      </div>

      {subtitle && <div style={styles.subtitle}>{subtitle}</div>}
      {footer && <div style={styles.footer}>{footer}</div>}
    </div>
  );
}

const styles = {
  card: {
    flex: 1,
    background: "#fff",
    borderRadius: "14px",
    padding: "16px",
    border: "1px solid #e5e7eb",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "14px",
    color: "#64748b",
  },
  title: {
    fontWeight: 500,
  },
  value: {
    fontSize: "28px",
    fontWeight: 700,
    marginTop: "8px",
  },
  subtitle: {
    marginTop: "8px",
    fontSize: "13px",
    color: "#020617",
  },
  footer: {
    marginTop: "6px",
    fontSize: "12px",
    color: "#64748b",
  },
};

export default StatCard;
