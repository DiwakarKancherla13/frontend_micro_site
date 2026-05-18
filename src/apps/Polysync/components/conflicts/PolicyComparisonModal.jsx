import React from "react";

export default function PolicyComparisonModal({
  open,
  onClose,
  comparison
}) {
  if (!open || !comparison) return null;

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>

        {/* HEADER */}
        <div style={styles.header}>
          <div>
            <h3>⚠ Policy Comparison</h3>
            <p style={styles.sub}>
              Review conflicting sections and differences
            </p>
          </div>
          <button onClick={onClose} style={styles.closeBtn}>✕</button>
        </div>

        {/* CONFLICT SUMMARY */}
        <div style={styles.summaryBox}>
          <h4>{comparison.title}</h4>
          <p>{comparison.description}</p>
        </div>

        {/* POLICIES */}
        <div style={styles.compareGrid}>
          
          {/* POLICY 1 */}
          <div style={styles.policyCard}>
            <div style={styles.policyHeader}>
               <b>#{comparison.policy_1_name}</b>
              <span style={styles.meta}>
                Updated {comparison.policy_1_date}
              </span>
            </div>

            <div
              className="policy-text"
              dangerouslySetInnerHTML={{
                __html: comparison.policy_1_desc
              }}
            />
          </div>

          {/* POLICY 2 */}
            <div style={styles.policyCard}>
            <div style={styles.policyHeader}>
               <b>#{comparison.policy_2_name}</b>
              <span style={styles.meta}>
                Updated {comparison.policy_2_date}
              </span>
            </div>

            <div
              className="policy-text"
              dangerouslySetInnerHTML={{
                __html: comparison.policy_2_desc
              }}
            />
          </div>

        </div>

        {/* LEGEND */}
        <div style={styles.legend}>
          <span className="legend duplicate">Duplicate</span>
          <span className="legend conflicting">Conflicting</span>
          <span className="legend missing">Missing</span>
          <span className="legend outdated">Outdated</span>
        </div>

      </div>
    </div>
  );
}
const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.4)",
    zIndex: 1000,
    display: "flex",
    justifyContent: "center",
    alignItems: "center"
  },
  modal: {
    background: "#fff",
    width: "95%",
    maxWidth: 1200,
    maxHeight: "90vh",
    overflowY: "auto",
    borderRadius: 16,
    padding: 20
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },
  sub: { color: "#6b7280", fontSize: 14 },
  closeBtn: {
    border: "none",
    background: "none",
    fontSize: 18,
    cursor: "pointer"
  },
  summaryBox: {
    background: "#eff6ff",
    border: "1px solid #bfdbfe",
    padding: 16,
    borderRadius: 12,
    marginTop: 12
  },
  compareGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 16,
    marginTop: 16
  },
  policyCard: {
    border: "1px solid #e5e7eb",
    borderRadius: 12,
    padding: 16
  },
  policyHeader: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: 8
  },
  meta: {
    fontSize: 12,
    color: "#6b7280"
  },
  legend: {
    display: "flex",
    gap: 10,
    marginTop: 16
  }
};
