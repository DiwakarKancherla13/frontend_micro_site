import { useEffect, useState } from "react";
import api from "../../api/client";
import { getPolicyFile } from "../../api/checkpolicy";
export default function UploadedPolicies() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchUploadedPolicies();
  }, []);

  const fetchUploadedPolicies = async () => {
    try {
      setLoading(true);
      const res = await api.get("/policies");
      const data = await res.data;
      setFiles(data || []);
    } catch (err) {
      console.error("Failed to fetch uploaded policies", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (policyId) => {
    console.log("Download policy:", policyId);
    const res = await getPolicyFile(policyId);
    const url = window.URL.createObjectURL(new Blob([res]));
    const link = document.createElement("a");
    link.href = url;
    link.download = "Updated_Policy.pdf";
    link.click();
  };

  const handleDelete = async (policyId) => {
    console.log("Delete policy:", policyId);
    await api.delete(`/delete/policies/${policyId}`);
    fetchUploadedPolicies()
  };

  if (loading) return <div>Loading uploaded files...</div>;

  return (
    <div>
      <h3>Uploaded Policy Files</h3>
      <p style={styles.subtitle}>
        All policy files that have been uploaded to the system
      </p>

      {files.map(file => (
        <div key={file.policy_id} style={styles.card}>
          <div style={styles.left}>
            📄
            <div>
              <div style={styles.fileName}>{file.file_name}</div>
              <div style={styles.meta}>
                📅 Uploaded {formatDate(file.created_at)}
              </div>
              {file.file_size_kb && (
                <span style={styles.size}>{file.file_size_kb} KB</span>
              )}
            </div>
          </div>

          <div style={styles.actions}>
            <button
              style={styles.downloadBtn}
              onClick={() =>
                handleDownload(file.policy_id)
              }
            >
              ⬇ Download
            </button>
            <span
              style={styles.delete}
              onClick={() => handleDelete(file.policy_id)}
            >
              🗑
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

const formatDate = (date) =>
  new Date(date).toLocaleString();

const styles = {
  subtitle: {
    color: "#6b7280",
    marginBottom: "16px"
  },
  card: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "16px",
    borderRadius: "14px",
    border: "1px solid #e5e7eb",
    marginBottom: "12px",
    background: "#fff"
  },
  left: {
    display: "flex",
    gap: "12px",
    alignItems: "flex-start"
  },
  fileName: {
    fontWeight: 600
  },
  meta: {
    fontSize: "13px",
    color: "#6b7280",
    marginTop: "4px"
  },
  size: {
    fontSize: "12px",
    background: "#f1f5f9",
    padding: "2px 8px",
    borderRadius: "10px",
    marginTop: "6px",
    display: "inline-block"
  },
  actions: {
    display: "flex",
    alignItems: "center",
    gap: "12px"
  },
  downloadBtn: {
    padding: "6px 12px",
    borderRadius: "20px",
    border: "1px solid #e5e7eb",
    background: "#fff",
    cursor: "pointer"
  },
  delete: {
    color: "red",
    cursor: "pointer"
  }
};
