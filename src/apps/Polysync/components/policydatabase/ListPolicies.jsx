import { useEffect, useState } from "react";
import api from "../../api/client";
import {getPolicyFile} from "../../api/checkpolicy"
import EditPolicyModal from "./EditPolicyModal"
export default function ListPoliciesDetails(cstatus) {
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [editPolicy, setEditPolicy] = useState(null);
  useEffect(() => {
    fetchPolicies();
  }, []);

  const fetchPolicies = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/policies?status=${cstatus.cstatus}`);
      const data = await res.data;
      setPolicies(data || []);
    } catch (error) {
      console.error(`Error fetching ${cstatus.cstatus} policies:`, error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPolicies = policies.filter(p =>
    p.policy_name.toLowerCase().includes(search.toLowerCase())
  );

  const formatDate = (isoDate) => {
    return new Date(isoDate).toLocaleDateString();
  };

  return (
    <>
      {/* Search */}
      <input
        type="text"
        placeholder="Search policies..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={styles.search}
      />

      {/* Loading */}
      {loading && <div>Loading approved policies...</div>}

      {/* Table */}
      {!loading && (
        <table style={styles.table}>
          <thead>
            <tr>
              <th>Document Name</th>
              <th>Countries</th>
              <th>Upload Date</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredPolicies.length === 0 && (
              <tr>
                <td colSpan="4" style={{ textAlign: "center" }}>
                  No approved policies found
                </td>
              </tr>
            )}

            {filteredPolicies.map(policy => (
              <tr key={policy.policy_id} style={{marginBottom:"25px"}}>
                <td>
                  <strong>{policy.policy_name}</strong>
                  <div style={styles.subText}>
                    Status: <span style={styles.statusApproved}>Approved</span>
                  </div>
                </td>

                <td>
                  {policy.countries.map(country => (
                    <span key={country} style={styles.countryBadge}>
                      {country}
                    </span>
                  ))}
                </td>

                <td>{formatDate(policy.created_at)}</td>

                <td style={styles.actions}>
                  <span title="View"
                    style={{ color: "red", cursor: "pointer" }}
                    onClick={() => handleView(policy.policy_id)}
                  >👁️</span>
                  <span
                    title="Edit"
                    style={{ cursor: "pointer" }}
                    onClick={() => setEditPolicy(policy)}
                    >
                    ✏️
                  </span>
                  {editPolicy && (
                    <EditPolicyModal
                        policy={editPolicy}
                        onClose={() => {
                        setEditPolicy(null);
                        fetchPolicies();
                        }}
                        onSuccess={() => {
                        setEditPolicy(null);
                        fetchPolicies();
                        }}
                    />
                    )}

                  <span title="Download"
                    style={{ color: "red", cursor: "pointer" }}
                    onClick={() => handleDownload(policy.policy_id)}
                  >⬇️</span>
                  <span
                    title="Delete"
                    style={{ color: "red", cursor: "pointer" }}
                    onClick={() => handleDelete(policy.policy_id)}
                  >
                    🗑️
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );

  async function handleView(policyId) {
    console.log("View policy:", policyId);
    const res = await getPolicyFile(policyId);
    const blob = new Blob([res], { type: "application/pdf" });
    const url = window.URL.createObjectURL(blob);
    window.open(url, "_blank");
  }
  async function handleDownload(policyId) {
    console.log("Download policy:", policyId);
    const res = await getPolicyFile(policyId);
    const url = window.URL.createObjectURL(new Blob([res]));
    const link = document.createElement("a");
    link.href = url;
    link.download = "Updated_Policy.pdf";
    link.click();
  }
  async function handleDelete(policyId) {
    console.log("Delete policy:", policyId);
    await api.delete(`/delete/policies/${policyId}`);
    fetchPolicies()
  }
}
const styles = {
  page: {
    padding: "24px",
    background: "#f9fafb",
    minHeight: "100vh"
  },
  title: { margin: 0 },
  subtitle: { color: "#6b7280", marginBottom: "16px" },

  tabs: {
    display: "flex",
    gap: "8px",
    background: "#ede9fe",
    padding: "6px",
    borderRadius: "20px",
    width: "fit-content",
    marginBottom: "20px"
  },
  tabButton: {
    border: "none",
    background: "transparent",
    padding: "8px 16px",
    borderRadius: "16px",
    cursor: "pointer"
  },
  activeTab: {
    background: "#7c3aed",
    color: "#fff"
  },

  card: {
    background: "#fff",
    borderRadius: "14px",
    padding: "16px",
    border: "1px solid #e5e7eb"
  },

  search: {
    width: "300px",
    padding: "8px 12px",
    marginBottom: "12px",
    borderRadius: "8px",
    border: "1px solid #e5e7eb"
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
    textAlign:"left"
  },

  badge: {
    background: "#dcfce7",
    color: "#166534",
    fontSize: "12px",
    padding: "2px 8px",
    borderRadius: "10px",
    marginLeft: "8px"
  },

  countryBadge: {
    background: "#f1f5f9",
    padding: "4px 8px",
    borderRadius: "10px"
  },

  subText: {
    fontSize: "12px",
    color: "#6b7280"
  }
};
