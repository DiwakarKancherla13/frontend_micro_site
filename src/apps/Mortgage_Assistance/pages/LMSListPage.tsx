import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  getLms,
  createLms,
  updateLms,
  deleteLms,
  LMSResponse,
  LMSIntake,
  LMSDecision,
  CreateLMSRequest,
} from "../api/lmsApi";
import { getBpmList } from "../api/bpmApi";
import { getEvaluatorsByEmail } from "../api/evaluatorApi";
import LoadingSpinner from "../components/LoadingSpinner";
import { useAuth } from "../context/AuthContext";

const INIT_CREATE = {
  loan_id: "",
  fc_sale_date: "",
  investor_type: "",
  investor_status: "",
  hardship_reason: "",
  desired_workflow: "",
  review_start_date: "",
  reasonable_date: "",
  facially_complete: "",
  stip_list: "",
  dm712_generated: "",
};

const INIT_EDIT = {
  fc_sale_date: "",
  investor_type: "",
  investor_status: "",
  hardship_reason: "",
  desired_workflow: "",
  review_start_date: "",
  reasonable_date: "",
  facially_complete: "",
  stip_list: "",
  dm712_generated: "",
};

const LMSListPage: React.FC = () => {
  const navigate = useNavigate();
  const { role, email } = useAuth();
  const [loans, setLoans] = useState<LMSResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [createModal, setCreateModal] = useState(false);
  const [createForm, setCreateForm] = useState(INIT_CREATE);
  const [creating, setCreating] = useState(false);

  const [editModal, setEditModal] = useState(false);
  const [editTarget, setEditTarget] = useState<LMSResponse | null>(null);
  const [editForm, setEditForm] = useState(INIT_EDIT);
  const [saving, setSaving] = useState(false);

  const fetchList = () => {
    setLoading(true);
    setError(false);

    // First, fetch all BPM records and keep only those with lms_case_flag === true
    getBpmList()
      .then((bpmRes) => {
        const flaggedIds = new Set(
          bpmRes.data
            .filter((b) => b.lms_case_flag === true)
            .map((b) => b.loan_id)
        );

        if (flaggedIds.size === 0) {
          setLoans([]);
          setLoading(false);
          return Promise.resolve();
        }

        if (role === "evaluator") {
          return getEvaluatorsByEmail(email)
            .then((records) => {
              const evalIds = [
                ...new Set(records.map((r) => r.loan_id).filter(Boolean)),
              ].filter((id) => flaggedIds.has(id));
              return Promise.allSettled(evalIds.map((id) => getLms(id)));
            })
            .then((results) => {
              if (!results) return;
              const found = (
                results as PromiseSettledResult<{ data: LMSResponse }>[]
              )
                .filter(
                  (r): r is PromiseFulfilledResult<{ data: LMSResponse }> =>
                    r.status === "fulfilled",
                )
                .map((r) => r.value.data);
              setLoans(found);
            });
        }

        // Admin / other roles: fetch LMS for all flagged loan IDs
        return Promise.allSettled([...flaggedIds].map((id) => getLms(id)))
          .then((results) => {
            const found = (
              results as PromiseSettledResult<{ data: LMSResponse }>[]
            )
              .filter(
                (r): r is PromiseFulfilledResult<{ data: LMSResponse }> =>
                  r.status === "fulfilled",
              )
              .map((r) => r.value.data);
            setLoans(found);
          });
      })
      .catch(() => {
        toast.error("Failed to load LMS list");
        setError(true);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchList();
  }, []);

  /* ── Build payload helper ── */
  const buildPayload = (form: typeof INIT_EDIT) => {
    const payload: Record<string, unknown> = {};
    if (form.fc_sale_date) payload.fc_sale_date = form.fc_sale_date;
    if (form.investor_type) payload.investor_type = form.investor_type;
    if (form.investor_status !== "")
      payload.investor_status = form.investor_status === "true";

    const intake: LMSIntake = {};
    if (form.hardship_reason) intake.hardship_reason = form.hardship_reason;
    if (form.desired_workflow) intake.desired_workflow = form.desired_workflow;
    if (form.review_start_date)
      intake.review_start_date = form.review_start_date;
    if (form.reasonable_date) intake.reasonable_date = form.reasonable_date;
    if (Object.keys(intake).length) payload.intake = intake;

    const decision: LMSDecision = {};
    if (form.facially_complete !== "")
      decision.facially_complete = form.facially_complete === "true";
    if (form.stip_list)
      decision.stip_list = form.stip_list
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    if (form.dm712_generated !== "")
      decision.dm712_generated = form.dm712_generated === "true";
    if (Object.keys(decision).length) payload.decision = decision;

    return payload;
  };

  /* ── Create ── */
  const handleCreate = async () => {
    if (!createForm.loan_id) {
      toast.error("Loan ID is required");
      return;
    }
    setCreating(true);
    try {
      const base = buildPayload(createForm);
      const payload: CreateLMSRequest = {
        loan_id: createForm.loan_id,
        ...base,
      } as CreateLMSRequest;
      await createLms(payload);
      toast.success("LMS record created");
      setCreateModal(false);
      setCreateForm(INIT_CREATE);
      fetchList();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to create LMS record",
      );
    } finally {
      setCreating(false);
    }
  };

  /* ── Edit ── */
  const openEdit = (loan: LMSResponse) => {
    setEditTarget(loan);
    setEditForm({
      fc_sale_date: loan.fc_sale_date ? loan.fc_sale_date.substring(0, 10) : "",
      investor_type: loan.investor_type ?? "",
      investor_status:
        loan.investor_status === true
          ? "true"
          : loan.investor_status === false
            ? "false"
            : "",
      hardship_reason: loan.intake?.hardship_reason ?? "",
      desired_workflow: loan.intake?.desired_workflow ?? "",
      review_start_date: loan.intake?.review_start_date
        ? loan.intake.review_start_date.substring(0, 10)
        : "",
      reasonable_date: loan.intake?.reasonable_date
        ? loan.intake.reasonable_date.substring(0, 10)
        : "",
      facially_complete:
        loan.decision?.facially_complete === true
          ? "true"
          : loan.decision?.facially_complete === false
            ? "false"
            : "",
      stip_list: loan.decision?.stip_list?.join(", ") ?? "",
      dm712_generated:
        loan.decision?.dm712_generated === true
          ? "true"
          : loan.decision?.dm712_generated === false
            ? "false"
            : "",
    });
    setEditModal(true);
  };

  const handleEdit = async () => {
    if (!editTarget) return;
    setSaving(true);
    try {
      const payload = buildPayload(editForm) as Partial<LMSResponse>;
      await updateLms(editTarget.loan_id, payload);
      toast.success("LMS record updated");
      setEditModal(false);
      setEditTarget(null);
      fetchList();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update LMS record",
      );
    } finally {
      setSaving(false);
    }
  };

  /* ── Delete ── */
  const handleDelete = async (loan_id: string) => {
    if (!window.confirm(`Delete LMS record for loan ${loan_id}?`)) return;
    try {
      await deleteLms(loan_id);
      setLoans((prev) => prev.filter((l) => l.loan_id !== loan_id));
      toast.success("LMS record deleted");
    } catch {
      toast.error("Failed to delete LMS record");
    }
  };

  const faciallyCompleteBadge = (val?: boolean | null) => {
    if (val === true)
      return (
        <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-800">
          ✅ Complete
        </span>
      );
    if (val === false)
      return (
        <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800">
          ❌ Incomplete
        </span>
      );
    return <span className="text-gray-400">—</span>;
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-6 border-l-4 border-usb-navy pl-4">
        <h1 className="text-2xl font-bold text-usb-navy">LMS – Loan Queue</h1>
        <p className="text-sm text-gray-500 mt-1">
          All active loss mitigation cases
        </p>
      </div>

      {role === "admin" && (
        <div className="mb-4 flex justify-end">
          <button
            onClick={() => setCreateModal(true)}
            className="bg-usb-navy text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-blue-900 transition-colors shadow-sm"
          >
            + Create LMS
          </button>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <LoadingSpinner size="lg" message="Loading LMS records…" />
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <p className="text-red-700 font-medium mb-3">Failed to load LMS records.</p>
          <button
            onClick={fetchList}
            className="bg-usb-navy text-white text-sm font-semibold px-5 py-2 rounded-lg hover:bg-blue-900 transition-colors"
          >
            Retry
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-[#E2E8F0] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-usb-lightblue text-usb-navy font-semibold text-left">
                  <th className="px-4 py-3">Loan ID</th>
                  <th className="px-4 py-3">Investor Type</th>
                  <th className="px-4 py-3">Hardship Reason</th>
                  <th className="px-4 py-3">Desired Workflow</th>
                  <th className="px-4 py-3">Review Start Date</th>
                  <th className="px-4 py-3">FC Sale Date</th>
                  <th className="px-4 py-3">Facially Complete</th>
                  <th className="px-4 py-3">Stip Count</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loans.map((loan) => (
                  <tr key={loan.loan_id} className="hover:bg-usb-gray transition-colors">
                    <td className="px-4 py-3 font-mono text-usb-navy font-medium">
                      {loan.loan_id}
                    </td>
                    <td className="px-4 py-3 text-gray-700">{loan.investor_type ?? "—"}</td>
                    <td className="px-4 py-3 text-gray-700">
                      {loan.intake?.hardship_reason ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      {loan.intake?.desired_workflow ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      {loan.intake?.review_start_date
                        ? new Date(loan.intake.review_start_date).toLocaleDateString()
                        : "—"}
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      {loan.fc_sale_date
                        ? new Date(loan.fc_sale_date).toLocaleDateString()
                        : "—"}
                    </td>
                    <td className="px-4 py-3">
                      {faciallyCompleteBadge(loan.decision?.facially_complete)}
                    </td>
                    <td className="px-4 py-3">
                      {loan.decision?.stip_count !== undefined ? (
                        <span
                          className={`font-semibold ${
                            loan.decision.stip_count > 0 ? "text-red-600" : "text-gray-700"
                          }`}
                        >
                          {loan.decision.stip_count}
                        </span>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => navigate(`/Mortgage_Assistance/lms/${loan.loan_id}`)}
                          className="bg-green-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-green-700 transition-colors whitespace-nowrap"
                        >
                          Open LMS
                        </button>
                        {role === "admin" && (
                          <>
                            <button
                              onClick={() => openEdit(loan)}
                              className="bg-usb-navy text-white text-xs font-semibold px-2.5 py-1.5 rounded hover:bg-blue-900 transition-colors"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(loan.loan_id)}
                              className="bg-red-50 text-red-600 border border-red-200 text-xs font-semibold px-2.5 py-1.5 rounded hover:bg-red-100 transition-colors"
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {loans.length === 0 && (
                  <tr>
                    <td colSpan={9} className="px-4 py-12 text-center text-gray-400">
                      No records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create LMS Modal */}
      {createModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl max-h-[90vh] flex flex-col">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-lg font-bold text-usb-navy">Create LMS Record</h2>
            </div>
            <div className="overflow-y-auto p-6 flex-1">
              <LSec label="Basic Info" />
              <div className="grid grid-cols-2 gap-3">
                <LF label="Loan ID *" value={createForm.loan_id} onChange={(v) => setCreateForm((f) => ({ ...f, loan_id: v }))} />
                <LF label="FC Sale Date" type="date" value={createForm.fc_sale_date} onChange={(v) => setCreateForm((f) => ({ ...f, fc_sale_date: v }))} />
                <LF label="Investor Type" value={createForm.investor_type} onChange={(v) => setCreateForm((f) => ({ ...f, investor_type: v }))} />
                <LS label="Investor Status" value={createForm.investor_status} onChange={(v) => setCreateForm((f) => ({ ...f, investor_status: v }))} />
              </div>
              <LSec label="Intake" />
              <div className="grid grid-cols-2 gap-3">
                <LF label="Hardship Reason" value={createForm.hardship_reason} onChange={(v) => setCreateForm((f) => ({ ...f, hardship_reason: v }))} />
                <LF label="Desired Workflow" value={createForm.desired_workflow} onChange={(v) => setCreateForm((f) => ({ ...f, desired_workflow: v }))} />
                <LF label="Review Start Date" type="date" value={createForm.review_start_date} onChange={(v) => setCreateForm((f) => ({ ...f, review_start_date: v }))} />
                <LF label="Reasonable Date" type="date" value={createForm.reasonable_date} onChange={(v) => setCreateForm((f) => ({ ...f, reasonable_date: v }))} />
              </div>
              <LSec label="Decision" />
              <div className="grid grid-cols-2 gap-3 mb-3">
                <LS label="Facially Complete" value={createForm.facially_complete} onChange={(v) => setCreateForm((f) => ({ ...f, facially_complete: v }))} />
                <LS label="DM-712 Generated" value={createForm.dm712_generated} onChange={(v) => setCreateForm((f) => ({ ...f, dm712_generated: v }))} />
              </div>
              <LF
                label="Stip List (comma-separated doc types)"
                value={createForm.stip_list}
                onChange={(v) => setCreateForm((f) => ({ ...f, stip_list: v }))}
              />
            </div>
            <div className="p-6 border-t border-gray-100 flex gap-3">
              <button
                onClick={handleCreate}
                disabled={creating || !createForm.loan_id}
                className="flex-1 bg-usb-navy text-white font-semibold py-2.5 rounded-lg hover:bg-blue-900 disabled:opacity-50 disabled:cursor-not-allowed text-sm transition-colors"
              >
                {creating ? "Creating…" : "Create"}
              </button>
              <button
                onClick={() => setCreateModal(false)}
                className="flex-1 border border-gray-300 text-gray-700 font-semibold py-2.5 rounded-lg hover:bg-gray-50 text-sm transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit LMS Modal */}
      {editModal && editTarget && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl max-h-[90vh] flex flex-col">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-lg font-bold text-usb-navy">
                Edit LMS — {editTarget.loan_id}
              </h2>
            </div>
            <div className="overflow-y-auto p-6 flex-1">
              <LSec label="Basic Info" />
              <div className="grid grid-cols-2 gap-3">
                <LF
                  label="FC Sale Date"
                  type="date"
                  value={editForm.fc_sale_date}
                  onChange={(v) =>
                    setEditForm((f) => ({ ...f, fc_sale_date: v }))
                  }
                />
                <LF
                  label="Investor Type"
                  value={editForm.investor_type}
                  onChange={(v) =>
                    setEditForm((f) => ({ ...f, investor_type: v }))
                  }
                />
                <LS
                  label="Investor Status"
                  value={editForm.investor_status}
                  onChange={(v) =>
                    setEditForm((f) => ({ ...f, investor_status: v }))
                  }
                />
              </div>
              <LSec label="Intake" />
              <div className="grid grid-cols-2 gap-3">
                <LF
                  label="Hardship Reason"
                  value={editForm.hardship_reason}
                  onChange={(v) =>
                    setEditForm((f) => ({ ...f, hardship_reason: v }))
                  }
                />
                <LF
                  label="Desired Workflow"
                  value={editForm.desired_workflow}
                  onChange={(v) =>
                    setEditForm((f) => ({ ...f, desired_workflow: v }))
                  }
                />
                <LF
                  label="Review Start Date"
                  type="date"
                  value={editForm.review_start_date}
                  onChange={(v) =>
                    setEditForm((f) => ({ ...f, review_start_date: v }))
                  }
                />
                <LF
                  label="Reasonable Date"
                  type="date"
                  value={editForm.reasonable_date}
                  onChange={(v) =>
                    setEditForm((f) => ({ ...f, reasonable_date: v }))
                  }
                />
              </div>
              <LSec label="Decision" />
              <div className="grid grid-cols-2 gap-3 mb-3">
                <LS
                  label="Facially Complete"
                  value={editForm.facially_complete}
                  onChange={(v) =>
                    setEditForm((f) => ({ ...f, facially_complete: v }))
                  }
                />
                <LS
                  label="DM-712 Generated"
                  value={editForm.dm712_generated}
                  onChange={(v) =>
                    setEditForm((f) => ({ ...f, dm712_generated: v }))
                  }
                />
              </div>
              <LF
                label="Stip List (comma-separated doc types)"
                value={editForm.stip_list}
                onChange={(v) => setEditForm((f) => ({ ...f, stip_list: v }))}
              />
            </div>
            <div className="p-6 border-t border-gray-100 flex gap-3">
              <button
                onClick={handleEdit}
                disabled={saving}
                className="flex-1 bg-usb-navy text-white font-semibold py-2.5 rounded-lg hover:bg-blue-900 disabled:opacity-50 disabled:cursor-not-allowed text-sm transition-colors"
              >
                {saving ? "Saving…" : "Save Changes"}
              </button>
              <button
                onClick={() => {
                  setEditModal(false);
                  setEditTarget(null);
                }}
                className="flex-1 border border-gray-300 text-gray-700 font-semibold py-2.5 rounded-lg hover:bg-gray-50 text-sm transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ── Shared form sub-components ── */
const LSec: React.FC<{ label: string }> = ({ label }) => (
  <div className="text-xs font-bold text-gray-500 uppercase tracking-wider bg-gray-50 rounded px-2 py-1.5 mt-4 mb-2 first:mt-0">
    {label}
  </div>
);

const LF: React.FC<{
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}> = ({ label, value, onChange, type = "text" }) => (
  <div>
    <label className="block text-xs font-medium text-gray-600 mb-1">
      {label}
    </label>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-usb-navy"
    />
  </div>
);

const LS: React.FC<{
  label: string;
  value: string;
  onChange: (v: string) => void;
}> = ({ label, value, onChange }) => (
  <div>
    <label className="block text-xs font-medium text-gray-600 mb-1">
      {label}
    </label>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-usb-navy bg-white"
    >
      <option value="">—</option>
      <option value="true">Yes</option>
      <option value="false">No</option>
    </select>
  </div>
);

export default LMSListPage;
