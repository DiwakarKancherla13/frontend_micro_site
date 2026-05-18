import { useEffect, useState } from "react";
import PolicyWorkflowCard from "./PolicyWorkflowCard";
import ReviewWorkflowModal from "./ReviewWorkflowModal";
import api from "../../api/client";

export default function NeedsReviewPolicies({ activeRole }) {
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openPolicy, setOpenPolicy] = useState(null); // ✅ FIXED

  useEffect(() => {
    fetchNeedsReviewPolicies();
  }, []);

  const fetchNeedsReviewPolicies = async () => {
    try {
      setLoading(true);

      const res1 = await api.get("/policies?status=needs_review");
      const res2 = await api.get("/policies?status=reviewed");

      const data = [
        ...(res1.data || []),
        ...(res2.data || [])
      ];

      setPolicies(data);
    } catch (err) {
      console.error("Failed to fetch needs review policies", err);
      setPolicies([]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenReview = (policy) => {
    setOpenPolicy(policy);
  };

  if (loading) return <div>Loading policies...</div>;
  if (!policies.length) return <div>No policies pending review</div>;

  return (
    <div>
      {policies.map((policy) => (
        <PolicyWorkflowCard
          key={policy.policy_id}
          policy={policy}
          activeRole={activeRole}
          onOpenReview={handleOpenReview} 
        />
      ))}

      {openPolicy && (
        <ReviewWorkflowModal
          policy={openPolicy}
          role={activeRole.toLowerCase()}
          onClose={() => setOpenPolicy(null)}
          onSuccess={() => {
            setOpenPolicy(null);
            fetchNeedsReviewPolicies();
          }}
        />
      )}
    </div>
  );
}
