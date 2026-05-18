import { useEffect, useState } from "react";
import {
  getFocusArea,
  getUploadedPloicy,
  uploadPolicy,
  analyzisePolicy,
  callRemedationAgent,
  getPolicyFile,
} from "../api/checkpolicy";
import RemediationModal from "../components/checkpolicy/RemediationModal";
import HelpSheet from "../components/help/HelpSheet";
import { checkPolicyGuide } from "../content/pageGuides";

export default function PolicyCompliancePage() {
  const [focusAreas, setFocusAreas] = useState([]);
  const [policies, setPolicies] = useState([]);
  const [selectedPolicy, setSelectedPolicy] = useState("");
  const [policyUrl, setPolicyUrl] = useState("");
  const [file, setFile] = useState(null);
  const [selectAll, setSelectAll] = useState("Deselect All");
  const [report, setReport] = useState(null);
  const [activityLog, setActivityLog] = useState([]);
  const [fixingIssueId, setFixingIssueId] = useState(null);
  const [pdfReady, setPdfReady] = useState(false);
  const [showRemediation, setShowRemediation] = useState(false);
  const [fixResponse, setFixResponse] = useState(null);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    fetchFocusAreas();
    fetchPolicies();
  }, []);

  const fetchFocusAreas = async () => {
    const res = await getFocusArea();
    setFocusAreas(res);
  };

  const fetchPolicies = async () => {
    const res = await getUploadedPloicy();
    setPolicies(res);
  };
  const uploadPolicyFile = async () => {
    const res = await uploadPolicy(file);
    const ures = await getUploadedPloicy();
    setPolicies(ures);
    alert(res.message);
  };
  const toggleFocusArea = (id) => {
    setFocusAreas((prev) =>
      prev.map((item) =>
        item.focus_id === id ? { ...item, checked: !item.checked } : item,
      ),
    );
  };

  const handleAnalyze = async () => {
    const payload = {
      policy_url: policyUrl,
      policy_id: selectedPolicy,
      focus_areas_ids: focusAreas
        .filter((f) => f.checked)
        .map((f) => f.focus_id),
    };

    const tempres = await analyzisePolicy(payload);

    const res = tempres?.agent_response?.analysis;
    console.log(res);
    setReport(res);

    setActivityLog((prev) => [
      {
        type: "success",
        message: `Document analysis complete - ${res.issues.length} issues found`,
        time: new Date(),
      },
      ...prev,
    ]);
  };

  const deselectAll = () => {
    const shouldDeselect = selectAll === "Deselect All";
    setFocusAreas((prev) =>
      prev.map((f) => ({
        ...f,
        checked: !shouldDeselect,
      })),
    );
    setSelectAll(shouldDeselect ? "Select All" : "Deselect All");
  };

  const fixUsingAI = async (issue) => {
    setFixingIssueId(issue.id);

    setActivityLog((prev) => [
      {
        type: "loading",
        message: `Generating fix for "${issue.title}"`,
        time: new Date(),
      },
      ...prev,
    ]);

    const res = await callRemedationAgent({
      issue: issue,
      policy_id: selectedPolicy,
    });
    res.summary = issue.description;
    res.title = issue.title;
    setFixResponse(res);
    setShowRemediation(true);
    setFixingIssueId(null);

    setActivityLog((prev) => [
      {
        type: "success",
        message: `Fix generated for "${issue.title}"`,
        time: new Date(),
      },
      ...prev,
    ]);
  };

  const downloadPdf = async () => {
    const res = await getPolicyFile(selectedPolicy);

    const url = window.URL.createObjectURL(new Blob([res]));
    const link = document.createElement("a");
    link.href = url;
    link.download = "Updated_Policy.pdf";
    link.click();
  };

  return (
    <div style={styles.page}>
      <div style={styles.topRow}>
        <div>
          <h2>Check Policy Compliance</h2>
          <p style={styles.subtext}>
            Provide a link to a policy document to analyze APRA compliance
          </p>
        </div>
        <button style={styles.guideButton} onClick={() => setShowGuide(true)}>
          How It Works
        </button>
      </div>

      <div style={styles.container}>
        {/* LEFT SIDE */}
        <div style={styles.left}>
          {/* Upload Card */}
          <div style={styles.card}>
            <h4>Upload New Policy</h4>

            <div style={styles.uploadBox}>
              <div style={styles.uploadLeft}>
                <span style={styles.uploadIcon}></span>
                <label style={styles.uploadLabel}>
                  Choose File
                  <input
                    type="file"
                    hidden
                    onChange={(e) => setFile(e.target.files[0])}
                  />
                </label>
                <span style={styles.fileName}>
                  {file ? file.name : "No file chosen"}
                </span>
              </div>

              <button style={styles.saveBtn} onClick={uploadPolicyFile}>
                Save
              </button>
            </div>
          </div>

          {/* Policy Analysis */}
          <div style={styles.card}>
            <h4>Policy Analysis</h4>

            {/* URL + Dropdown side-by-side */}
            <div style={styles.row}>
              <input
                placeholder="Enter policy URL"
                value={policyUrl}
                onChange={(e) => setPolicyUrl(e.target.value)}
                style={styles.input}
              />

              <select
                value={selectedPolicy}
                onChange={(e) => setSelectedPolicy(e.target.value)}
                style={styles.select}
              >
                <option value="">Select policy</option>
                {policies.map((p) => (
                  <option key={p.policy_id} value={p.policy_id}>
                    {p.policy_name}
                  </option>
                ))}
              </select>
            </div>

            <button style={styles.analyzeBtn} onClick={handleAnalyze}>
              Analyze Policy Compliance
            </button>
          </div>

          {report && (
            <div style={styles.card}>
              <h3>Compliance Analysis Report</h3>
              <small>
                Generated {new Date(report.generated_at).toLocaleString()}
              </small>

              <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                <h1>{report.complianceScore}%</h1>
                <span style={{ color: "red", fontWeight: 600 }}>
                  {report.status}
                </span>
              </div>

              <progress value={report.complianceScore} max="100" />

              <h4>Executive Summary</h4>
              <p>{report.summary}</p>
            </div>
          )}
          {report?.issues?.map((issue) => (
            <div key={issue.id} style={styles.card}>
              {/* <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {issue.risk_tags.map(tag => (
                    <span key={tag} style={styles.tag}>{tag}</span>
                ))}
                </div> */}

              <h4>{issue.title}</h4>
              <p>{issue.description}</p>

              <h5>Regulatory Assessments</h5>
              {issue.regulatoryAssessments.map((a, idx) => (
                <div key={idx}>
                  <p>
                    <b>{a.source}</b> - {a.risk}, {a.reference}
                  </p>
                  <p>{a.rationale}</p>
                </div>
              ))}
              <div style={styles.recommendation}>
                <b>RECOMMENDATION</b>
                <p>{issue.recommendation}</p>
              </div>

              <button
                disabled={fixingIssueId === issue.id}
                onClick={() => fixUsingAI(issue)}
              >
                ✨ Fix using AI
              </button>
            </div>
          ))}
        </div>

        {/* RIGHT SIDE */}
        <div style={styles.right}>
          <div style={styles.card}>
            <div style={styles.headerRow}>
              <h4>Compliance Focus Areas</h4>
              <button style={styles.linkBtn} onClick={deselectAll}>
                {selectAll}
              </button>
            </div>

            {focusAreas.map((item) => (
              <label key={item.focus_id} style={styles.checkbox}>
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={() => toggleFocusArea(item.focus_id)}
                />
                {item.focus_name}
              </label>
            ))}
          </div>
          <button disabled={!pdfReady} onClick={downloadPdf}>
            Download PDF ({pdfReady ? 1 : 0})
          </button>

          <div style={styles.card}>
            <h4>Activity Log</h4>

            {activityLog.map((log, i) => (
              <div
                key={i}
                style={{
                  padding: 10,
                  borderRadius: 8,
                  marginBottom: 8,
                  background: log.type === "loading" ? "#fff7ed" : "#ecfeff",
                }}
              >
                <p>{log.message}</p>
                <small>{log.time.toLocaleTimeString()}</small>
              </div>
            ))}
          </div>
        </div>
      </div>

      <RemediationModal
        open={showRemediation}
        onClose={() => setShowRemediation(false)}
        fixResponse={fixResponse}
        policyId={selectedPolicy}
        onAccepted={() => {
          setPdfReady(true);
          setActivityLog((prev) => [
            {
              type: "success",
              message: "Fix accepted and policy moved to review",
              time: new Date(),
            },
            ...prev,
          ]);
        }}
      />

      <HelpSheet
        open={showGuide}
        onClose={() => setShowGuide(false)}
        title="How Check Policy Works"
        subtitle="Use this page to upload a policy, run compliance analysis, and action remediation guidance."
        steps={checkPolicyGuide}
      />
    </div>
  );
}

/* ---------------- Styles ---------------- */

const styles = {
  page: { padding: 24, fontFamily: "Inter, sans-serif" },
  topRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 16,
  },
  subtext: { color: "#6b7280", marginBottom: 20 },
  container: { display: "flex", gap: 20 },
  left: { flex: 2 },
  right: { flex: 1 },
  guideButton: {
    border: "1px solid #7c3aed",
    background: "#f5f3ff",
    color: "#6d28d9",
    padding: "8px 14px",
    borderRadius: 10,
    cursor: "pointer",
    fontWeight: 600,
  },

  card: {
    background: "#fff",
    padding: 20,
    borderRadius: 14,
    border: "1px solid #e5e7eb",
    marginBottom: 20,
  },

  /* Upload */
  uploadBox: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    border: "1px dashed #c4b5fd",
    borderRadius: 12,
    padding: 14,
    marginTop: 10,
  },
  uploadLeft: {
    display: "flex",
    alignItems: "center",
    gap: 10,
  },
  uploadIcon: { fontSize: 18 },
  uploadLabel: {
    color: "#6d28d9",
    cursor: "pointer",
    fontWeight: 500,
  },
  fileName: { color: "#6b7280", fontSize: 14 },
  saveBtn: {
    padding: "6px 16px",
    borderRadius: 10,
    border: "none",
    background: "#a78bfa",
    color: "#fff",
    cursor: "pointer",
  },

  /* Inputs */
  row: {
    display: "flex",
    gap: 12,
    marginBottom: 16,
  },
  input: {
    flex: 2,
    padding: 10,
    borderRadius: 10,
    border: "1px solid #d1d5db",
  },
  select: {
    flex: 1,
    padding: 10,
    borderRadius: 10,
    border: "1px solid #d1d5db",
  },

  analyzeBtn: {
    width: "100%",
    padding: 12,
    borderRadius: 24,
    border: "none",
    color: "#fff",
    background: "linear-gradient(to right, #6d4aff, #a855f7)",
    cursor: "pointer",
  },

  /* Right panel */
  headerRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  checkbox: {
    display: "block",
    marginTop: 10,
    fontSize: 14,
  },
  linkBtn: {
    border: "none",
    background: "none",
    color: "#6366f1",
    cursor: "pointer",
  },
};
