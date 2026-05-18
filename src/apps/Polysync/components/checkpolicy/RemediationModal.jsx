import { useState,useEffect } from "react";
import {applyFix} from "../../api/checkpolicy";
export default function RemediationModal({
  open,
  onClose,
  fixResponse,
  policyId,
  onAccepted
}) {
    
  const [isEditing, setIsEditing] = useState(false);
  const [fixText, setFixText] = useState("");
  const [saving, setSaving] = useState(false);
  useEffect(() => {
  if (fixResponse?.agent_response) {
    setFixText(fixResponse.agent_response.remediations[0].postView.revisedText);
  }
}, [fixResponse]);
  if (!open || !fixResponse) return null;

  const acceptFix = async () => {
    setSaving(true);
    const data=await applyFix({
        policy_id: policyId,
        issue_id: fixResponse.issue_id,
        updated_policy_text: fixText,
        current_txt:fixResponse.agent_response.remediations[0].preView.currentText,
        summery:fixResponse.agent_response.overallRemediationSummary,
        title:fixResponse.agent_response.remediations[0].issueTitle,
        status: "needs_review",
        sub_status:"edit"
        
    });
    setSaving(false);
    onAccepted?.();
    onClose();
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>

        {/* HEADER */}
        <div style={styles.header}>
          <h3>✨ AI-Generated Remediation Plan</h3>
          <button onClick={onClose} style={styles.close}>✕</button>
        </div>

        {/* REMEDIATION SUMMARY */}
        <section style={styles.cardBlue}>
          <h4>Remediation Summary</h4>
          <p>{fixResponse.agent_response.overallRemediationSummary}</p>
          <p>
            {/* <b>Current Score:</b> {fixResponse.current_score}% &nbsp;→&nbsp; */}
            <b style={{ color: "green" }}>
              Estimated Score: {fixResponse.agent_response.estimatedComplianceScorePostRemediation}%
            </b>
          </p>
        </section>

        {/* CURRENT TEXT */}
        <section style={styles.cardRed}>
          <h4>⚠ Current Text (Pre-View)</h4>
          <p>
            <b>Section:</b> {fixResponse.agent_response.remediations[0].preView.policySection} ({fixResponse.agent_response.remediations[0].severity})
          </p>

          <pre style={styles.pre}>{fixResponse.agent_response.remediations[0].preView.currentText}</pre>

          <b>Issues Identified:</b>
          <ul>
            {fixResponse?.agent_response?.remediations[0].preView.issues.map(
              (issue, idx) => (
                <li key={idx} style={{ color: "red" }}>
                  {issue}
                </li>
              )
            )}
          </ul>
        </section>
        <section style={styles.cardGreen}>
          <div style={styles.flexBetween}>
            <h4>Proposed Fix</h4>

            {!isEditing ? (
              <button style={styles.editBtn} onClick={() => setIsEditing(true)}>
                Edit
              </button>
            ) : (
              <button style={styles.saveBtn} onClick={() => setIsEditing(false)}>
                Save Changes
              </button>
            )}
          </div>
            
          {!isEditing ? (
            <pre style={styles.pre}>{fixText}</pre>
          ) : (
            <textarea
              value={fixText}
              onChange={e => setFixText(e.target.value)}
              style={styles.textarea}
            />
          )}

          {/* CHANGE HIGHLIGHTS (COMMON) */}
          {/* <div style={styles.highlightBox}>
            <b>CHANGES HIGHLIGHTED</b>
            {fixResponse.change_highlights.added && (
              <p>ADDED: {fixResponse.change_highlights.added}</p>
            )}
            {fixResponse.change_highlights.updated && (
              <p>UPDATED: {fixResponse.change_highlights.updated}</p>
            )}
            {fixResponse.change_highlights.removed && (
              <p>REMOVED: {fixResponse.change_highlights.removed}</p>
            )}
          </div> */}
        </section>

        {/* RATIONALE */}
        <section style={styles.card}>
          <h4>Rationale & Risk Assessment</h4>
          <p><b>APRA Alignment:</b><br/> {fixResponse.agent_response.remediations[0].rationale.regulatoryAlignment}</p>
          <p>
            <b style={{ color: "red" }}>Risk if Not Fixed:</b> <br/>{fixResponse.agent_response.remediations[0].rationale.riskOfNotFixing}
          </p>
          <p><b>Legal Basis:</b> <br/>{fixResponse.agent_response.remediations[0].rationale.legalBasis}</p>
          
          <p><b>APRA Standard Reference:</b>{" "}</p>
            <a href="{fixResponse.rationale.standard_reference.link}" target="_blank">{fixResponse.agent_response.remediations[0].rationale.apraStandardReference}</a>
        </section>

        {/* IMPLEMENTATION */}
        <section style={styles.card}>
          <h4>Implementation Guidance</h4>

          <b>Required Approvals:</b>
          <ul>
            {fixResponse.agent_response.remediations[0].implementationGuidance.requiredApprovals.map(
              (a, idx) => <li key={idx}>{a}</li>
            )}
          </ul>

          <p><b>Communication Plan:</b> {fixResponse.agent_response.remediations[0].implementationGuidance.communicationPlan}</p>
          <p><b>Training Impact:</b> {fixResponse.agent_response.remediations[0].implementationGuidance.trainingImpact}</p>
          <p><b>Effective Date:</b> {fixResponse.agent_response.remediations[0].implementationGuidance.effectiveDate}</p>

          <b>Related Policy Updates:</b>
          <ul>
            {fixResponse.agent_response.remediations[0].implementationGuidance.relatedPolicyUpdates.map(
              (p, idx) => <li key={idx}>{p}</li>
            )}
          </ul>
        </section>

        {/* QUALITY */}
        <section style={styles.card}>
          <h4>Quality Checks & Timeline</h4>

          <div style={styles.grid2}>
            <p><b>Legal Review Required:</b> {fixResponse.agent_response.remediations[0].qualityChecks.legalReviewRequired ? "Yes" : "No"}</p>
            <p><b>Executive Approval Required:</b> {fixResponse.agent_response.remediations[0].qualityChecks.executiveApprovalRequired ? "Yes" : "No"}</p>
             <p><b>Flagged for Super User:</b> {fixResponse.agent_response.remediations[0].qualityChecks.flaggedForSuperUser}</p>
            <p><b>Complexity:</b> {fixResponse.agent_response.remediations[0].qualityChecks.complexityRating}</p>
            <p><b>Estimated Time:</b> {fixResponse.agent_response.remediations[0].qualityChecks.estimatedImplementationTime}</p>
          </div>
        </section>

        {/* FOOTER */}
        <section style={styles.footer}>
          <button onClick={onClose} style={styles.rejectBtn}>
            Reject
          </button>
          <button
            onClick={acceptFix}
            disabled={saving}
            style={styles.acceptBtn}
          >
            {saving ? "Applying..." : "Accept"}
          </button>
        </section>

      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.4)",
    zIndex: 999,
    display: "flex",
    justifyContent: "center",
    alignItems: "center"
  },
  modal: {
    width: "900px",
    maxHeight: "90vh",
    overflowY: "auto",
    background: "#fff",
    borderRadius: 16,
    padding: 20
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },
  close: { border: "none", background: "none", fontSize: 18 },
  card: {
    border: "1px solid #e5e7eb",
    borderRadius: 12,
    padding: 16,
    marginTop: 16
  },
  cardBlue: {
    background: "#eff6ff",
    borderRadius: 12,
    padding: 16
  },
  cardRed: {
    background: "#fef2f2",
    borderRadius: 12,
    padding: 16,
    marginTop: 16
  },
  cardGreen: {
    background: "#f0fdf4",
    borderRadius: 12,
    padding: 16,
    marginTop: 16
  },
  pre: {
    background: "#f9fafb",
    padding: 12,
    borderRadius: 8,
    whiteSpace: "pre-wrap"
  },
  textarea: {
    width: "100%",
    minHeight: 200,
    fontFamily: "monospace",
    padding: 12
  },
  highlightBox: {
    background: "#eef2ff",
    padding: 12,
    borderRadius: 8,
    marginTop: 12
  },
  flexBetween: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },
  editBtn: {
    background: "#6366f1",
    color: "#fff",
    border: "none",
    padding: "6px 14px",
    borderRadius: 8
  },
  saveBtn: {
    background: "#16a34a",
    color: "#fff",
    border: "none",
    padding: "6px 14px",
    borderRadius: 8
  },
  grid2: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 12
  },
  footer: {
    display: "flex",
    justifyContent: "flex-end",
    gap: 12,
    marginTop: 20
  },
  rejectBtn: {
    padding: "8px 16px",
    borderRadius: 8
  },
  acceptBtn: {
    padding: "8px 16px",
    borderRadius: 8,
    background: "#16a34a",
    color: "#fff",
    border: "none"
  }
};
