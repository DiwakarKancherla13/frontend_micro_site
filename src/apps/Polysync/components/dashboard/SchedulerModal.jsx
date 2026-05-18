import { useState } from "react";
import { saveSchedulerConfig } from "../../api/scheduler";

function SchedulerModal({ onClose, onSaved }) {
  const [frequency, setFrequency] = useState("monthly");
  const [dayOfMonth, setDayOfMonth] = useState(1);
  const [dayOfWeek, setDayOfWeek] = useState("MON");
  const [time, setTime] = useState("09:00");
  const [enabled, setEnabled] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    try {
      await saveSchedulerConfig({
        frequency,
        day_of_month: frequency === "monthly" ? dayOfMonth : null,
        day_of_week: frequency === "weekly" ? dayOfWeek : null,
        time_of_day: time,
        enabled,
      });
      onSaved();
      onClose();
    } catch (e) {
      alert("Failed to save scheduler");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <div style={styles.header}>
          <h3>Configure Compliance Scheduler</h3>
          <span style={styles.close} onClick={onClose}>✕</span>
        </div>

        <p style={styles.desc}>
          Set how often compliance checks should run automatically.
        </p>

        {/* Frequency */}
        <label>Frequency</label>
        <select
          value={frequency}
          onChange={(e) => setFrequency(e.target.value)}
          style={styles.input}
        >
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
        </select>

        {/* Weekly */}
        {frequency === "weekly" && (
          <>
            <label>Day of Week</label>
            <select
              value={dayOfWeek}
              onChange={(e) => setDayOfWeek(e.target.value)}
              style={styles.input}
            >
              {["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"].map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </>
        )}

        {/* Monthly */}
        {frequency === "monthly" && (
          <>
            <label>Day of Month</label>
            <select
              value={dayOfMonth}
              onChange={(e) => setDayOfMonth(Number(e.target.value))}
              style={styles.input}
            >
              {[...Array(28)].map((_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1}
                </option>
              ))}
            </select>
          </>
        )}

        {/* Time */}
        <label>Time of Day</label>
        <input
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          style={styles.input}
        />

        {/* Toggle */}
        <div style={styles.toggleRow}>
          <span>Enable Scheduler</span>
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => setEnabled(e.target.checked)}
          />
        </div>

        {/* Actions */}
        <div style={styles.actions}>
          <button onClick={onClose} style={styles.cancel}>Cancel</button>
          <button onClick={handleSave} style={styles.save} disabled={loading}>
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.3)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
  },
  modal: {
    background: "#fff",
    borderRadius: "16px",
    padding: "20px",
    width: "400px",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
  },
  close: {
    cursor: "pointer",
  },
  desc: {
    fontSize: "13px",
    color: "#64748b",
    marginBottom: "16px",
  },
  input: {
    width: "100%",
    padding: "8px",
    margin: "6px 0 12px",
    borderRadius: "8px",
    border: "1px solid #e5e7eb",
  },
  toggleRow: {
    display: "flex",
    justifyContent: "space-between",
    marginTop: "12px",
  },
  actions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    marginTop: "20px",
  },
  cancel: {
    padding: "8px 14px",
    borderRadius: "999px",
    border: "1px solid #e5e7eb",
    background: "#fff",
    cursor: "pointer",
  },
  save: {
    padding: "8px 16px",
    borderRadius: "999px",
    background: "#6366f1",
    color: "#fff",
    border: "none",
    cursor: "pointer",
  },
};

export default SchedulerModal;
