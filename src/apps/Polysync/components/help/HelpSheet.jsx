import { useEffect, useState } from "react";

export default function HelpSheet({ open, onClose, title, subtitle, steps }) {
  const [shouldRender, setShouldRender] = useState(open);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    let timeoutId;

    if (open) {
      setShouldRender(true);
      requestAnimationFrame(() => setIsVisible(true));
    } else {
      setIsVisible(false);
      timeoutId = setTimeout(() => setShouldRender(false), 220);
    }

    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [open]);

  if (!shouldRender) {
    return null;
  }

  return (
    <div
      style={{
        ...styles.overlay,
        opacity: isVisible ? 1 : 0,
        pointerEvents: isVisible ? "auto" : "none",
      }}
      onClick={onClose}
    >
      <div
        style={{
          ...styles.sheet,
          transform: isVisible ? "translateX(0)" : "translateX(100%)",
        }}
        onClick={(event) => event.stopPropagation()}
      >
        <div style={styles.header}>
          <div>
            <h3 style={styles.title}>{title}</h3>
            <p style={styles.subtitle}>{subtitle}</p>
          </div>
          <button style={styles.closeButton} onClick={onClose}>
            Close
          </button>
        </div>

        <div style={styles.stepsList}>
          {steps.map((step, index) => (
            <div key={step.title} style={styles.stepCard}>
              <div style={styles.stepIndex}>{index + 1}</div>
              <div>
                <div style={styles.stepTitle}>{step.title}</div>
                <div style={styles.stepDetail}>{step.detail}</div>
                <ul style={styles.pointsList}>
                  {step.points.map((point) => (
                    <li key={point} style={styles.pointItem}>
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(15, 23, 42, 0.28)",
    display: "flex",
    justifyContent: "flex-end",
    zIndex: 2000,
    transition: "opacity 220ms ease",
  },
  sheet: {
    width: "min(460px, 100vw)",
    height: "100vh",
    background: "#ffffff",
    borderLeft: "1px solid #e2e8f0",
    boxShadow: "-18px 0 40px rgba(15, 23, 42, 0.14)",
    padding: "24px",
    overflowY: "auto",
    transition: "transform 220ms ease",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "12px",
    paddingBottom: "14px",
    borderBottom: "1px solid #e2e8f0",
  },
  title: {
    margin: 0,
    color: "#0f172a",
    fontSize: "20px",
  },
  subtitle: {
    margin: "8px 0 0 0",
    color: "#475569",
    fontSize: "14px",
    lineHeight: 1.5,
  },
  closeButton: {
    border: "1px solid #cbd5e1",
    background: "#fff",
    color: "#334155",
    padding: "8px 12px",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: 600,
  },
  stepsList: {
    display: "grid",
    gap: "14px",
    marginTop: "18px",
  },
  stepCard: {
    display: "grid",
    gridTemplateColumns: "34px 1fr",
    gap: "12px",
    padding: "14px",
    border: "1px solid #e2e8f0",
    borderRadius: "14px",
    background: "#f8fafc",
  },
  stepIndex: {
    width: "34px",
    height: "34px",
    display: "grid",
    placeItems: "center",
    borderRadius: "999px",
    background: "#dbeafe",
    color: "#1d4ed8",
    fontWeight: 700,
  },
  stepTitle: {
    fontWeight: 700,
    color: "#0f172a",
  },
  stepDetail: {
    marginTop: "4px",
    color: "#334155",
    fontSize: "14px",
    lineHeight: 1.5,
  },
  pointsList: {
    margin: "10px 0 0 0",
    paddingLeft: "18px",
    color: "#334155",
  },
  pointItem: {
    marginBottom: "6px",
    lineHeight: 1.5,
  },
};
