import { useEffect, useState } from "react";
import api from "../api/client";
import { getUploadedPloicy } from "../api/checkpolicy";
import PolicyComparisonModal from "../components/conflicts/PolicyComparisonModal";
import HelpSheet from "../components/help/HelpSheet";
import { conflictsGuide } from "../content/pageGuides";
export default function Conflicts() {
  const [history, setHistory] = useState([]);
  const [summary, setSummary] = useState({});
  const [file1, setFile1] = useState("");
  const [file2, setFile2] = useState("");
  const [loading, setLoading] = useState(false);
  const [policylist, setPolicylist] = useState([]);
  const [showComparison, setShowComparison] = useState(false);
  const [activeComparison, setActiveComparison] = useState(null);
  const [showGuide, setShowGuide] = useState(false);

  const loadData = async () => {
    setLoading(true);
    const res = await api.get("/history/compare-policies");
    setSummary(res.data.summary);
    setHistory(res.data.history);
    setLoading(false);
    const resPolicy = await getUploadedPloicy();
    setPolicylist(resPolicy);
  };

  useEffect(() => {
    loadData();
  }, []);

  /* ---------------- CLEAR ALL ---------------- */
  const clearAll = async () => {
    await api.delete("/clear/compare-policies");
    loadData();
  };

  /* ---------------- RUN COMPARISON ---------------- */
  const runComparison = async () => {
    if (!file1 || !file2) {
      alert("Please select both files");
      return;
    }

    if (file1 === file2) {
      alert("Please select two different files");
      return;
    }

    const res = await api.post("/compare-policies", {
      policy1_id: file1,
      policy2_id: file2,
    });
    if (res.data.message == "") {
      loadData();
    } else {
      alert(res.data.message);
    }
  };

  return (
    <div style={styles.page}>
      {/* HEADER */}
      <div style={styles.header}>
        <div>
          <h2>Policy Conflicts</h2>
          <p style={styles.sub}>
            Compare and identify overlapping, redundant, contradictory, and
            outdated policies
          </p>
        </div>
        <div style={styles.headerActions}>
          <button style={styles.guideBtn} onClick={() => setShowGuide(true)}>
            How It Works
          </button>
          <button style={styles.clearBtn} onClick={clearAll}>
            Clear All
          </button>
        </div>
      </div>

      {/* COMPARE */}
      <div style={styles.card}>
        <h4>Compare Policies</h4>

        <div style={styles.row}>
          <select value={file1} onChange={(e) => setFile1(e.target.value)}>
            <option value="">Select first file</option>
            {policylist.map((p1) => (
              <option key={p1.policy_id} value={p1.policy_id}>
                {p1.policy_name}
              </option>
            ))}
          </select>

          <select value={file2} onChange={(e) => setFile2(e.target.value)}>
            <option value="">Select second file</option>
            {policylist.map((p2) => (
              <option key={p2.policy_id} value={p2.policy_id}>
                {p2.policy_name}
              </option>
            ))}
          </select>

          <button onClick={runComparison} style={styles.runBtn}>
            ▶ Run Comparison
          </button>
        </div>
      </div>

      {/* SUMMARY */}
      <div style={styles.summaryRow}>
        <SummaryCard title="Total Conflicts" value={summary.total} />
        <SummaryCard
          title="Contradictions"
          value={summary.contradictions}
          color="red"
        />
        <SummaryCard
          title="Duplicates"
          value={summary.duplicates}
          color="blue"
        />
        <SummaryCard title="Outdated" value={summary.outdated} color="orange" />
      </div>

      {/* HISTORY LIST */}
      <div style={styles.card}>
        <h4>Detected Conflicts</h4>
        <p style={styles.sub}>
          Click on any conflict to view detailed policy comparison
        </p>

        {loading && <p>Loading...</p>}

        {history.map((h) => (
          <div
            key={h.comparison_id}
            style={styles.conflictCard}
            onClick={() => {
              setActiveComparison(h);
              setShowComparison(true);
            }}
          >
            <div style={styles.badges}>
              <span style={styles.badge}>{h.type}</span>
              <span style={styles.badge}>{h.severity} Severity</span>
            </div>

            <p>
              📄 <b>{h.policy_1_name}</b> · Updated {h.policy_1_date}
            </p>
            <p>vs</p>
            <p>
              📄 <b>{h.policy_2_name}</b> · Updated {h.policy_2_date}
            </p>

            <div style={styles.desc}>{h.description}</div>
          </div>
        ))}
      </div>
      <PolicyComparisonModal
        open={showComparison}
        comparison={activeComparison}
        onClose={() => setShowComparison(false)}
      />
      <HelpSheet
        open={showGuide}
        onClose={() => setShowGuide(false)}
        title="How Policy Conflicts Works"
        subtitle="Use this page to compare two policies, review conflict summaries, and inspect detailed overlaps."
        steps={conflictsGuide}
      />
    </div>
  );
}

const SummaryCard = ({ title, value, color }) => (
  <div style={{ ...styles.summaryCard, borderColor: color || "#e5e7eb" }}>
    <p>{title}</p>
    <h3>{value || 0}</h3>
  </div>
);

/* ---------------- STYLES ---------------- */
const styles = {
  page: { padding: 24, fontFamily: "Inter" },
  header: { display: "flex", justifyContent: "space-between" },
  headerActions: { display: "flex", gap: 10, alignItems: "center" },
  sub: { color: "#6b7280", fontSize: 14 },
  guideBtn: {
    border: "1px solid #6366f1",
    color: "#4338ca",
    background: "#eef2ff",
    padding: "8px 12px",
    borderRadius: 8,
    cursor: "pointer",
    height: "40px",
    fontWeight: 600,
  },
  clearBtn: {
    border: "1px solid #fecaca",
    color: "#dc2626",
    padding: "8px",
    borderRadius: 8,
    height: "40px",
  },
  card: {
    background: "#fff",
    padding: 20,
    borderRadius: 14,
    border: "1px solid #e5e7eb",
    marginTop: 20,
  },
  row: { display: "flex", gap: 12, marginTop: 12 },
  runBtn: {
    background: "linear-gradient(to right,#a78bfa,#c084fc)",
    border: "none",
    color: "#fff",
    padding: "8px 16px",
    borderRadius: 20,
  },
  summaryRow: { display: "flex", gap: 12, marginTop: 20 },
  summaryCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    border: "1px solid",
  },
  conflictCard: {
    border: "1px solid #c7d2fe",
    borderRadius: 12,
    padding: 16,
    marginTop: 12,
    cursor: "pointer",
  },
  badges: { display: "flex", gap: 8 },
  badge: {
    border: "1px solid #c7d2fe",
    padding: "2px 8px",
    borderRadius: 12,
    fontSize: 12,
  },
  desc: {
    background: "#f9fafb",
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
  },
};
