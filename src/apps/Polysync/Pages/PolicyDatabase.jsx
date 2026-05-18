import { useState } from "react";
import ListPoliciesDetails from "../components/policydatabase/ListPolicies";
import UploadedPolicies from "../components/policydatabase/UploadedPolicies";
import NeedsReviewPolicies from "../components/policydatabase/NeedsReviewPolicies";
import HelpSheet from "../components/help/HelpSheet";
import { policyDatabaseGuide } from "../content/pageGuides";
const TABS = [
  { key: "approved", label: "Approved Policies" },
  { key: "reviewed", label: "Reviewed Policies" },
  { key: "needs_review", label: "Needs Review Policies" },
  { key: "uploaded", label: "Uploaded Policies" },
];

export default function PolicyDatabase({ activeRole, setActiveRole }) {
  const [activeTab, setActiveTab] = useState("approved");
  const [showGuide, setShowGuide] = useState(false);

  return (
    <div style={styles.page}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>Policy Database</h2>
          <p style={styles.subtitle}>
            Manage uploaded files and review documents
          </p>
        </div>
        <button style={styles.guideButton} onClick={() => setShowGuide(true)}>
          How It Works
        </button>
      </div>

      {/* Tabs */}
      <div style={styles.tabs}>
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              ...styles.tabButton,
              ...(activeTab === tab.key ? styles.activeTab : {}),
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={styles.card}>
        {activeTab === "approved" && <ListPoliciesDetails cstatus="approved" />}
        {activeTab === "reviewed" && <ListPoliciesDetails cstatus="reviewed" />}
        {activeTab === "needs_review" && (
          <NeedsReviewPolicies activeRole={activeRole} />
        )}
        {activeTab === "uploaded" && <UploadedPolicies />}
      </div>

      <HelpSheet
        open={showGuide}
        onClose={() => setShowGuide(false)}
        title="How Policy Database Works"
        subtitle="Use this page to manage policy records by workflow stage and keep reviews moving forward."
        steps={policyDatabaseGuide}
      />
    </div>
  );
}
const styles = {
  page: {
    padding: "24px",
    background: "#f9fafb",
    minHeight: "100vh",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "16px",
  },
  title: { margin: 0 },
  subtitle: { color: "#6b7280", marginBottom: "16px" },
  guideButton: {
    border: "1px solid #7c3aed",
    background: "#f5f3ff",
    color: "#6d28d9",
    padding: "8px 14px",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: 600,
  },

  tabs: {
    display: "flex",
    gap: "8px",
    background: "#ede9fe",
    padding: "6px",
    borderRadius: "20px",
    width: "fit-content",
    marginBottom: "20px",
  },
  tabButton: {
    border: "none",
    background: "transparent",
    padding: "8px 16px",
    borderRadius: "16px",
    cursor: "pointer",
  },
  activeTab: {
    background: "#7c3aed",
    color: "#fff",
  },

  card: {
    background: "#fff",
    borderRadius: "14px",
    padding: "16px",
    border: "1px solid #e5e7eb",
  },

  search: {
    width: "300px",
    padding: "8px 12px",
    marginBottom: "12px",
    borderRadius: "8px",
    border: "1px solid #e5e7eb",
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
  },

  badge: {
    background: "#dcfce7",
    color: "#166534",
    fontSize: "12px",
    padding: "2px 8px",
    borderRadius: "10px",
    marginLeft: "8px",
  },

  countryBadge: {
    background: "#f1f5f9",
    padding: "4px 8px",
    borderRadius: "10px",
  },

  subText: {
    fontSize: "12px",
    color: "#6b7280",
  },
};
