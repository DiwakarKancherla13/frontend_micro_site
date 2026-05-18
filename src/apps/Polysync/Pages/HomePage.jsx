import { useEffect, useState } from "react";
import { getDashboardValue } from "../api/homepage";
import StatCard from "../components/dashboard/StatCard";
import RegulatoryUpdatesCard from "../components/dashboard/RegulatoryUpdatesCard";
import ComplianceSchedulerCard from "../components/dashboard/ComplianceSchedulerCard";
import FlippableStatCard from "../components/dashboard/FlippableStatCard";
import { getSchedulerConfig } from "../api/scheduler";
import HelpSheet from "../components/help/HelpSheet";
import { dashboardGuide } from "../content/pageGuides";

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [scheduleStats, schedulerSetStata] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showGuide, setShowGuide] = useState(false);
  const loadScheduler = async () => {
    const data = await getSchedulerConfig();
    schedulerSetStata(data);
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const statsData = await getDashboardValue();
        const scheduledstatsData = await getSchedulerConfig();
        setStats(statsData);
        schedulerSetStata(scheduledstatsData);
      } catch (err) {
        console.error("Dashboard API error", err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) return <div>Loading dashboard...</div>;
  if (!stats) {
    return (
      <div style={{ padding: 24, color: "#6b7280" }}>
        Dashboard data is unavailable. The Polysync backend API is not reachable in this demo.
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <div style={styles.guideRow}>
        <button style={styles.guideButton} onClick={() => setShowGuide(true)}>
          How It Works
        </button>
      </div>

      <div style={{ display: "flex", gap: "16px" }}>
        <StatCard
          title="Uploaded Policies"
          value={stats.uploaded_policies}
          subtitle="Uploaded to database"
          footer={`${stats.reviewed_policies} reviewed`}
        />

        <FlippableStatCard
          front={
            <StatCard
              title="Compliant"
              value={stats.compliant_count}
              valueColor="#16a34a"
              subtitle="Compliance rate on target ✓"
              footer={`${stats.compliant_count} of ${stats.reviewed_policies} reviewed`}
            />
          }
          back={
            <div style={{ textAlign: "center" }}>
              <div style={{ fontWeight: 600 }}>Average Compliance Score</div>
              <div
                style={{ fontSize: "26px", color: "#16a34a", marginTop: "6px" }}
              >
                {stats.average_compliance_score}%
              </div>
              <div
                style={{ fontSize: "12px", color: "#64748b", marginTop: "6px" }}
              >
                Overall compliance rate<br></br>
                Across {stats.reviewed_policies} reviewed policies
              </div>
            </div>
          }
        />

        <StatCard
          title="Needs Review"
          value={stats.needs_review_count}
          valueColor="#f97316"
          footer="Polcies that need review"
        />

        <StatCard
          title="Conflicts"
          value={stats.conflict_count}
          valueColor="#dc2626"
          footer="Overlapping & contradictory policies"
        />
      </div>

      <div style={{ display: "flex", gap: "16px" }}>
        <RegulatoryUpdatesCard />

        <ComplianceSchedulerCard
          enabled={scheduleStats.is_enabled}
          nextRun={scheduleStats.scheduler_next_run}
          onRefresh={loadScheduler}
        />
      </div>

      <HelpSheet
        open={showGuide}
        onClose={() => setShowGuide(false)}
        title="How Dashboard Works"
        subtitle="Use this page to monitor compliance status, recent updates, and scheduled checks."
        steps={dashboardGuide}
      />
    </div>
  );
}

const styles = {
  guideRow: {
    display: "flex",
    justifyContent: "flex-end",
  },
  guideButton: {
    border: "1px solid #1d4ed8",
    background: "#eff6ff",
    color: "#1e40af",
    padding: "8px 14px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: 600,
  },
};

export default Dashboard;
