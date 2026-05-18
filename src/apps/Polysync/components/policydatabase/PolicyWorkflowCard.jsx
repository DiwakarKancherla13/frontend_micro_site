import PolicyProgressBar from "./PolicyProgressBar";
import PolicyActionButton from "./PolicyActionButton";
import { getPolicyFile } from "../../api/checkpolicy";
export default function PolicyWorkflowCard({ policy, activeRole,onOpenReview }) {
  const handleDownload = async (policyId) => {
      console.log("Download policy:", policyId);
      const res = await getPolicyFile(policyId);
      const url = window.URL.createObjectURL(new Blob([res]));
      const link = document.createElement("a");
      link.href = url;
      link.download = "Updated_Policy.pdf";
      link.click();
    };
  return (
    <div style={styles.card}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <div style={styles.title}>{policy.policy_name}</div>
          <div style={styles.subTitle}>
            Created at : {formatDate(policy.created_at)}
          </div>
        </div>
        {policy.sub_status && (
          <span style={styles.badge}>
            {policy.sub_status}
          </span>
        )}

      </div>

      {/* Progress */}
      <PolicyProgressBar subStatus={policy.sub_status} />

      {/* Footer */}
      <div style={styles.footer}>
        <div style={styles.actions}>
            <PolicyActionButton
            role={activeRole}
            policy={policy}
            onOpenReview={onOpenReview}
            />
            <span
            title="Download"
            style={styles.icon}
            onClick={() => handleDownload(policy.policy_id)}
            >
            ⬇️
            </span>
        </div>
     </div>

    </div>
  );
}

const formatDate = (date) =>
  new Date(date).toLocaleDateString();

const styles = {
  card: {
    border: "1px solid #e5e7eb",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    background: "#fff"
  },
  header: {
    display: "flex",
    justifyContent: "space-between"
  },
  title: {
    fontWeight: 600
  },
  subTitle: {
    fontSize: 12,
    color: "#6b7280"
  },
  badge: {
    padding: "8px",
    borderRadius: 12,
    background: "#948fa8ff",
    color: "#2c2f2aff",
    fontSize: 14,
    height:"20px",
    width:"30px",
    textTransform: "capitalize"
    
  },
  footer: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },
  changes: {
    fontSize: 13,
    color: "#6b7280"
  },
  actions: {
    display: "flex",
    gap: 10,
    alignItems: "center"
  },
  icon: {
    cursor: "pointer"
  }
};
