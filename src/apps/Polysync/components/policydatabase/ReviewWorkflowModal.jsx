import { useEffect, useState } from "react";
import api from "../../api/client";
export default function ReviewWorkflowModal({
  policy,
  role,
  onClose,
  onSuccess
}) {
  const [comments, setComments] = useState([]);
  const [changes, setChanges] = useState([]);
  const [responseText, setResponseText] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const [commentsRes, changesRes] = await Promise.all([
      api.get(`/policy_remediation/comment/${policy.policy_id}`),
      api.get(`/policy_remediation/${policy.policy_id}`)
    ]);

    setComments(commentsRes.data || []);
    setChanges(changesRes.data || []);
    setLoading(false);
  };

  const handlePrimaryAction = async () => {
    const formData=new FormData();
    formData.append("policy_id",policy.policy_id);
    formData.append("policy_name",policy.policy_name);
    formData.append("policy_status",policy.status);

    if (role === "author") {
        formData.append("policy_sub_status","review")
    }
    else if (role === "reviewer") {
        formData.append("policy_sub_status","approve")
    }
    else if (role === "approver") {
        formData.append("policy_sub_status","completed")
    }
    await api.post("/policies",formData);
    onSuccess();
  };

  if (loading) return <div style={styles.modal}>Loading...</div>;

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        {/* HEADER */}
        <Header
          policy={policy}
          role={role}
          onClose={onClose}
          onPrimary={handlePrimaryAction}
        />

        <div style={styles.body}>
          <CommentsPanel
            comments={comments}
            setComments={setComments}
            responseText={responseText}
            setResponseText={setResponseText}
            role={role}
            policy={policy}
          />

          <ChangesPanel
            changes={changes}
            role={role}
          />
        </div>
      </div>
    </div>
  );
}

function Header({ policy, role, onClose, onPrimary }) {
  const primaryLabel =
    role === "author"
      ? "Submit for Review"
      : role === "reviewer"
      ? "Send for Approval"
      : "Approve";

  return (
    <div style={styles.header}>
      <div>
        <h3>{policy.policy_name}</h3>
        <p>Review the changes and add comments</p>
      </div>

      <div style={styles.headerActions}>
        <span style={styles.phaseBadge}>
          {policy.sub_status}
        </span>

        <button style={styles.primaryBtn} onClick={onPrimary}>
          ✓ {primaryLabel}
        </button>

        <span onClick={onClose} style={styles.close}>✕</span>
      </div>
    </div>
  );
}

function CommentsPanel({ comments,setComments, responseText, setResponseText, role, policy }) {
    const addComment = async () => {
        try {
            await api.post("/policy_remediation/comment", {
            policy_id: policy.policy_id,
            comment_text: responseText,
            comment_by: role,
            comment_state: policy.status,
            comment_sub_state: policy.sub_status
            });

            setResponseText("");

            const commentsRes = await api.get(
            `/policy_remediation/comment/${policy.policy_id}`
            );

            setComments(commentsRes.data || []);

        } catch (err) {
            console.error("Failed to add comment", err);
        }
    };


  return (
    <div style={styles.left}>
      <h4>Comments ({comments.length})</h4>
    
    <div style={styles.commentCont}>
      {comments.length === 0 && (
        <div style={styles.empty}>No comments yet</div>
      )}

      {comments.map((c, i) => (
        <div key={i} style={styles.comment}>
          <b>{c.comment_by}</b>
          <p>{c.comment_txt}</p>
          <span>{new Date(c.commented_at).toLocaleString()}</span>
        </div>
      ))}
    </div>
      {/* Add response */}
      <textarea
        placeholder="Respond to reviewer comments or add notes..."
        value={responseText}
        onChange={(e) => setResponseText(e.target.value)}
        style={styles.textarea}
      />
      
    <button onClick={addComment} style={styles.saveBtn}>Add Comment</button>
    </div>
  );
}

function ChangesPanel({ changes, role }) {
  return (
    <div style={styles.right}>
      <h4>Document Changes ({changes.length})</h4>

      {changes.map((chg, idx) => (
        <ChangeItem
          key={idx}
          change={chg}
          editable={role === "author"}
        />
      ))}
    </div>
  );
}

function ChangeItem({ change, editable }) {
  const [isEditing, setIsEditing] = useState(false);
  const [revisedText, setRevisedText] = useState(change.recomended_text);

  const saveEdit = async () => {
    await api.put("/policy_remediation", {
      new_updated_text: revisedText,
      remediation_id:change.remediation_id
    });
    setIsEditing(false);
  };

  return (
    <div style={styles.changeCard}>
      <h5>{change.title}</h5>

      <div style={styles.original}>
        <b>Original Text</b>
        <p>{change.current_text}</p>
      </div>

      <div style={styles.revised}>
        <b>Revised Text</b>
        <br/>

        {isEditing ? (
          <>
            <textarea
              value={revisedText}
              onChange={(e) => setRevisedText(e.target.value)}
              style={styles.textarea}
            />
            <button onClick={saveEdit} style={styles.saveBtn}>Save</button>
          </>
        ) : (
          <>
            <p>{revisedText}</p>
            {editable && (
              <button onClick={() => setIsEditing(true)} style={styles.editBtn}>
                ✎ Edit
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.45)",
    zIndex: 999,
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },

  modal: {
    background: "#fff",
    width: "92%",
    height: "90%",
    borderRadius: 14,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden"
  },

  /* ---------- HEADER ---------- */
  header: {
    padding: "16px 20px",
    borderBottom: "1px solid #e5e7eb",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },

  headerActions: {
    display: "flex",
    alignItems: "center",
    gap: 12
  },

  phaseBadge: {
    padding: "4px 10px",
    borderRadius: 12,
    fontSize: 12,
    background: "#ede9fe",
    color: "#7c3aed"
  },

  primaryBtn: {
    background: "#16a34a",
    color: "#fff",
    border: "none",
    borderRadius: 20,
    padding: "6px 14px",
    fontSize: 13,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: 6
  },

  close: {
    cursor: "pointer",
    fontSize: 18,
    marginLeft: 8
  },

  /* ---------- BODY ---------- */
  body: {
    display: "flex",
    flex: 1,
    overflow: "hidden"
  },

  /* ---------- LEFT PANEL ---------- */
  left: {
    width: "30%",
    borderRight: "1px solid #e5e7eb",
    padding: "16px",
    display: "flex",
    flexDirection: "column"
  },

  section: {
    marginBottom: 12
  },

  empty: {
    fontSize: 13,
    color: "#9ca3af",
    marginTop: 12
  },
  commentCont:{
    height:"40%",
    overflowY:"auto"
  },
  comment: {
    background: "#f9fafb",
    borderRadius: 8,
    padding: "10px",
    marginBottom: 10,
  },

  commentText: {
    fontSize: 13,
    marginTop: 4
  },

  commentDate: {
    fontSize: 11,
    color: "#6b7280",
    marginTop: 4
  },

  textarea: {
    marginTop: "auto",
    minHeight: 90,
    resize: "none",
    padding: 10,
    borderRadius: 10,
    border: "1px solid #e5e7eb",
    outline: "none",
    width:"90%"
  },

  /* ---------- RIGHT PANEL ---------- */
  right: {
    flex: 1,
    padding: "16px",
    overflowY: "auto"
  },

  changeCard: {
    border: "1px solid #e5e7eb",
    borderRadius: 12,
    padding: 14,
    marginBottom: 16
  },

  original: {
    background: "#fef2f2",
    borderRadius: 10,
    padding: 12,
    marginTop: 10,
    fontSize: 13
  },

  revised: {
    background: "#ecfdf5",
    borderRadius: 10,
    padding: 12,
    marginTop: 10,
    fontSize: 13,
    position: "relative"
  },

  editBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    fontSize: 12,
    cursor: "pointer",
    background: "#fff",
    border: "1px solid #e5e7eb",
    borderRadius: 12,
    padding: "2px 8px"
  },

  saveBtn: {
    marginTop: 8,
    padding: "4px 10px",
    fontSize: 12,
    borderRadius: 12,
    border: "1px solid #16a34a",
    background: "#16a34a",
    color: "#fff",
    cursor: "pointer"
  }
};
