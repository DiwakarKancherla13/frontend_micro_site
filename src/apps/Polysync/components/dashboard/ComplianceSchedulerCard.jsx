import { useState } from "react";
import SchedulerModal from "./SchedulerModal";

function ComplianceSchedulerCard({ enabled, nextRun, onRefresh }) {
  const isActive = enabled && nextRun;
  const [open, setOpen] = useState(false);

  return (
    <>
    <div style={styles.card}>
      <div style={styles.header}>
        <div>
          <div style={styles.title}>Compliance Scheduler</div>
          <div style={styles.subtitle}>
            Automate regular compliance checks
          </div>
        </div>

        {isActive ? (
          <span style={styles.active}>✓ Active</span>
        ) : (
          <span style={styles.inactive}>Disabled</span>
        )}
      </div>

      <div style={styles.row}>
        <span>⏰ Next Run</span>
        <span>
          {nextRun ? formatDate(nextRun) : "Not scheduled"}
        </span>
      </div>

      <div style={styles.toggleRow}>
        <span>Enable Scheduler</span>
        <input type="checkbox" checked={!!enabled} readOnly />
      </div>

      <button style={styles.button} onClick={() => setOpen(true)}>
        ⚙ Configure Schedule
      </button>

      <div style={styles.note}>
        Scheduled checks will analyze all approved policies and notify
        stakeholders if compliance drops below thresholds.
      </div>
    </div>
    {open && (
        <SchedulerModal
          onClose={() => setOpen(false)}
          onSaved={onRefresh}
        />
    )}
    </>
  );
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleString();
}

const styles = {
  card: {
    background: "#fff",
    borderRadius: "14px",
    padding: "20px",
    border: "1px solid #e5e7eb",
    flex: 1,
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
  },
  title: { fontWeight: 600 },
  subtitle: { fontSize: "13px", color: "#64748b" },

  active: {
    background: "#6366f1",
    color: "#fff",
    padding: "4px 10px",
    borderRadius: "999px",
    fontSize: "12px",
  },
  inactive: {
    background: "#e5e7eb",
    color: "#475569",
    padding: "4px 10px",
    borderRadius: "999px",
    fontSize: "12px",
  },

  row: {
    display: "flex",
    justifyContent: "space-between",
    marginTop: "16px",
    fontSize: "14px",
  },

  toggleRow: {
    display: "flex",
    justifyContent: "space-between",
    marginTop: "16px",
  },

  button: {
    marginTop: "16px",
    width: "100%",
    padding: "8px",
    borderRadius: "999px",
    border: "1px solid #e5e7eb",
    background: "#fff",
    cursor: "pointer",
  },

  note: {
    marginTop: "12px",
    fontSize: "12px",
    color: "#64748b",
  },
};

export default ComplianceSchedulerCard;
