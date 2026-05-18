import {getregulatoryupdate} from "../../api/regulatoryupdate";

import { useEffect, useState } from "react";

function RegulatoryUpdatesCard() {
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchUpdates = async () => {
    try {
      setLoading(true);
      setUpdates([]); 
      const data = await getregulatoryupdate();
      console.log(data)
      setUpdates(data || []);
    } catch (error) {
      console.error("Error fetching updates:", error);
    } finally {
      setLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    fetchUpdates();
  }, []);

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <div>
          <div style={styles.title}>Regulatory Updates</div>
          <div style={styles.subtitle}>
            Recent regulatory changes in APRA, ASIC, and ASX
          </div>
        </div>

        {/* ✅ Refresh button */}
        <button
          style={styles.refresh}
          onClick={fetchUpdates}
          disabled={loading}
          title="Refresh updates"
        >
          ⟳
        </button>
      </div>

      <div style={styles.badge}>AU Australia</div>

      {/* Loading */}
      {loading && <div style={styles.empty}>Refreshing updates...</div>}

      {/* Empty */}
      {!loading && updates.length === 0 && (
        <div style={styles.empty}>
          <div style={styles.icon}>📅</div>
          <div>No updates in the last 6 months ✓</div>
        </div>
      )}

      {/* List */}
      {!loading && updates.length > 0 && (
        <div style={styles.list}>
          {updates.map((item) => (
            <div key={item.id} style={styles.updateItem}>
              <div style={styles.updateTitle}>{item.title}</div>
              <div style={styles.updateDesc}>{item.summary}
                <br></br>
                <a href={item.source_url} target="_blank">Read More...</a>
              </div>
              <div style={styles.updateMeta}>
                {item.date} · {item.regulatory_body}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  card: {
    flex: 2,
    background: "#fff",
    borderRadius: "14px",
    padding: "20px",
    border: "1px solid #e5e7eb",
    maxHeight:"22rem",
    overflowY:"auto"
  },
  header: {
    display: "flex",
    justifyContent: "space-between"
  },
  title: {
    fontWeight: 600,
  },
  subtitle: {
    fontSize: "13px",
    color: "#64748b",
  },
  badge: {
    display: "inline-block",
    marginTop: "12px",
    padding: "4px 10px",
    borderRadius: "999px",
    background: "#f1f5f9",
    fontSize: "12px",
  },
  list: {
    marginTop: "16px",
  },
  updateItem: {
    padding: "12px 0",
    borderBottom: "1px solid #e5e7eb",
  },
  updateTitle: {
    fontWeight: 600,
    marginBottom: "4px",
  },
  updateDesc: {
    fontSize: "14px",
    color: "#334155",
    marginBottom: "6px",
  },
  updateMeta: {
    fontSize: "12px",
    color: "#64748b",
  },
  empty: {
    marginTop: "40px",
    textAlign: "center",
    color: "#64748b",
  },
  icon: {
    fontSize: "22px",
    marginBottom: "8px",
  },
  refresh: {
    border: "none",
    background: "transparent",
    cursor: "pointer",
    fontSize: "16px",
    transition: "transform 0.6s",
  }

};

export default RegulatoryUpdatesCard;
