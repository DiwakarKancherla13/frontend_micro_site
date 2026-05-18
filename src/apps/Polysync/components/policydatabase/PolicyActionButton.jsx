export default function PolicyActionButton({ role, policy,onOpenReview }) {
  const { sub_status } = policy;
  // EDIT PHASE
  if (sub_status.toLowerCase() === "edit" && role.toLowerCase() === "author") {
    return <Button label="Continue Edit" onOpenReview={onOpenReview} policy={policy} />;
  }

  // REVIEW PHASE
  if (sub_status.toLowerCase() === "review") {
    if (role.toLowerCase() === "author") return <Button label="View Document" onOpenReview={onOpenReview} policy={policy} />;
    if (role.toLowerCase() === "reviewer") return <Button label="Review & Comment" onOpenReview={onOpenReview} policy={policy} />;
  }

  // APPROVAL PHASE
  if (sub_status.toLowerCase() === "approve") {
    if (role.toLowerCase() === "author") return <Button label="View Document" onOpenReview={onOpenReview} policy={policy} />;
    if (role.toLowerCase() === "approver") return <Button label="Approve & Comment" onOpenReview={onOpenReview} policy={policy}/>;
  }

  return null;
}

function Button({ label,onOpenReview,policy}) {
  return (
    <button style={styles.button}
    onClick={() => onOpenReview(policy)}
    >
      👁 {label}
    </button>
  );
}

const styles = {
  button: {
    padding: "6px 14px",
    borderRadius: 20,
    border: "1px solid #e5e7eb",
    background: "#fff",
    cursor: "pointer",
    fontSize: 13
  }
};
