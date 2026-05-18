export default function PolicyProgressBar({ subStatus }) {
  const steps = ["edit", "review", "approve"];

  const getStatus = (step) => {
    if (steps.indexOf(step) < steps.indexOf(subStatus)) return "done";
    if (step === subStatus) return "active";
    return "pending";
  };

  return (
    <div style={styles.wrapper}>
      {steps.map((step, idx) => (
        <div key={step} style={styles.step}>
          <div
            style={{
              ...styles.circle,
              ...circleStyle(getStatus(step))
            }}
          >
            {getStatus(step) === "done" ? "✓" : "👁"}
          </div>

          <div style={styles.label}>{capitalize(step)}</div>

          {idx < steps.length - 1 && (
            <div
              style={{
                ...styles.line,
                background:
                  getStatus(steps[idx + 1]) === "pending"
                    ? "#e5e7eb"
                    : "#22c55e"
              }}
            />
          )}
        </div>
      ))}
    </div>
  );
}

const capitalize = (s) => s[0].toUpperCase() + s.slice(1);

const circleStyle = (status) => ({
  done: { background: "#22c55e", color: "#fff" },
  active: { background: "#2563eb", color: "#fff" },
  pending: { background: "#e5e7eb", color: "#9ca3af" }
}[status]);

const styles = {
  wrapper: {
    display: "flex",
    alignItems: "center",
    margin: "16px 0"
  },
  step: {
    display: "flex",
    alignItems: "center",
    position: "relative"
  },
  circle: {
    width: 28,
    height: 28,
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 14
  },
  label: {
    fontSize: 12,
    marginTop: 6,
    textAlign: "center",
    width: 60
  },
  line: {
    width: 120,
    height: 3,
    margin: "0 8px"
  }
};
