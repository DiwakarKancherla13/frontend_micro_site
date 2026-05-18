import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import axios from "axios";
import { getLms, updateLms, patchLmsQuestion, LMSResponse, LMSAnswer, LMSStip } from "../api/lmsApi";
import {
  artOrchestrate,
  ARTOrchestratorOutput,
  ARTAnswer,
  Stip,
} from "../api/agentApi";
import LoadingSpinner from "../components/LoadingSpinner";
import ConfidenceBadge from "../components/ConfidenceBadge";
import { ProgressModal } from "../components/ProgressModal";
 
type ARTStep = "idle" | "orchestrate" | "done";
 
const LMSPage: React.FC = () => {
  const { loan_id } = useParams<{ loan_id: string }>();
  const navigate = useNavigate();
 
  const [lms, setLms] = useState<LMSResponse | null>(null);
  const [loading, setLoading] = useState(true);
 
  // ART state
  const [artStep, setArtStep] = useState<ARTStep>("idle");
  const [artResult, setArtResult] = useState<ARTOrchestratorOutput | null>(
    null,
  );
 
  // Human review state
  const [checked1, setChecked1] = useState(false);
  const [checked2, setChecked2] = useState(false);
  const [checked3, setChecked3] = useState(false);
 
  // Inline edit state
  const [editMode, setEditMode] = useState<Record<string, boolean>>({});
  const [editValues, setEditValues] = useState<Record<string, string>>({});
  const [editedAnswers, setEditedAnswers] = useState<Record<string, string>>(
    {},
  );
  const [finalized, setFinalized] = useState<boolean | null>(null);
  const [decisionRevealed, setDecisionRevealed] = useState(false);
  const [artProgress, setArtProgress] = useState(0);
  const [artProgressText, setArtProgressText] = useState("");
 
  const fetchLms = () => {
    if (!loan_id) return;
    setLoading(true);
    getLms(loan_id)
      .then((res) => {
        setLms(res.data);
        if (
          res.data.decision?.facially_complete === true ||
          res.data.decision?.facially_complete === false
        ) {
          setDecisionRevealed(true);
        }
      })
      .catch(() => toast.error("Failed to load LMS data"))
      .finally(() => setLoading(false));
  };
 
  useEffect(() => {
    fetchLms();
    const navEntry = performance.getEntriesByType("navigation")[0] as
      | PerformanceNavigationTiming
      | undefined;
    const isReload = navEntry?.type === "reload";
    if (isReload) {
      sessionStorage.removeItem(`art_${loan_id}`);
      return;
    }
    const saved = sessionStorage.getItem(`art_${loan_id}`);
    if (saved) {
      try {
        setArtResult(JSON.parse(saved));
        setArtStep("done");
      } catch {
        /* ignore */
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loan_id]);

  // When lms loads from DB and has saved ART output, reconstruct artResult so the UI shows saved results
  useEffect(() => {
    if (!lms || artResult) return;
    const questions = lms.questions ?? [];
    const decision = lms.decision;
    if (questions.length === 0 || !decision?.verdict) return;

    const stips: Stip[] = (decision.stips ?? []).map((s) => ({
      stip_id: s.stip_id,
      question_id: s.question_id,
      category: s.category,
      document_required: s.document_required,
      reason: s.reason,
    }));

    const synthetic: ARTOrchestratorOutput = {
      loan_id: lms.loan_id,
      decision_tree_agent_output: {
        loan_id: lms.loan_id,
        borrower_name: "",
        evaluation_date: "",
        overall_confidence: decision.overall_confidence ?? 0,
        answers: questions.map((q) => ({
          question_id: q.question_id,
          question: q.question,
          answer: q.answer ?? "",
          confidence: q.confidence,
          explanation: q.explanation,
        })),
        stip_count: decision.stip_count ?? 0,
        stip_list: stips,
      },
      stip_accumulation_agent_output: {
        loan_id: lms.loan_id,
        borrower_name: "",
        evaluation_date: "",
        verdict: decision.verdict ?? "",
        verdict_reason: decision.verdict_reason ?? "",
        overall_confidence: decision.overall_confidence ?? 0,
        low_confidence_flags: [],
        stip_count: decision.stip_count ?? 0,
        stip_list: stips,
        dm712_required: decision.dm712_required ?? false,
        summary: decision.summary ?? { total_questions: 0, passed: 0, failed: 0, low_confidence: 0 },
      },
    };

    setArtResult(synthetic);
    setArtStep("done");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lms]);
 
  const handleRunART = async () => {
    if (!loan_id) return;
    sessionStorage.removeItem(`art_${loan_id}`);
    setArtResult(null);
    setArtStep("orchestrate");
    setDecisionRevealed(false);
    setArtProgress(10);
    setArtProgressText("Running ART Orchestrator Agent — analyzing decision tree...");

    try {
      const res = await artOrchestrate(loan_id);
      setArtProgress(100);
      setArtProgressText("ART Tool complete ✓");
      setArtResult(res.data);
      setArtStep("done");
      sessionStorage.setItem(`art_${loan_id}`, JSON.stringify(res.data));

      // Auto-save ART output to DB
      const dt = res.data.decision_tree_agent_output;
      const stipAcc = res.data.stip_accumulation_agent_output;
      try {
        await updateLms(loan_id, {
          questions: dt.answers.map((a): LMSAnswer => ({
            question_id: a.question_id,
            question: a.question,
            answer: a.answer,
            confidence: a.confidence,
            explanation: a.explanation,
          })),
          decision: {
            facially_complete: lms?.decision?.facially_complete ?? null,
            verdict: stipAcc.verdict,
            verdict_reason: stipAcc.verdict_reason,
            overall_confidence: stipAcc.overall_confidence,
            stip_count: stipAcc.stip_count,
            stips: stipAcc.stip_list.map((s): LMSStip => ({
              stip_id: s.stip_id,
              question_id: s.question_id,
              category: s.category,
              document_required: s.document_required,
              reason: s.reason,
              doc_info: null,
            })),
            dm712_generated: false,
            dm712_required: stipAcc.dm712_required,
            summary: stipAcc.summary,
          },
        });
        fetchLms();
      } catch {
        toast("ART results displayed but could not be auto-saved to database.", { icon: "⚠️" });
      }
    } catch (err) {
      if (axios.isAxiosError(err) && err.code === "ECONNABORTED") {
        toast.error("ART Orchestrator timed out. Please try again.");
      } else {
        toast.error("ART Orchestrator failed. Please try again.");
      }
      setArtStep("idle");
    }
  };
 
  // FIX 1: Accept `complete: boolean` parameter from the button clicks
  const handleFinalize = async (complete: boolean) => {
    if (!loan_id) return;
    try {
      await updateLms(loan_id, {
        decision: {
          ...(lms?.decision ?? {}),
          facially_complete: complete,
          dm712_generated: true,
        },
      });
      setFinalized(complete);
      setDecisionRevealed(true);
      fetchLms();
      toast.success(
        complete
          ? "✅ Confirmed: Facially Complete"
          : "❌ Confirmed: Facially Incomplete",
      );
    } catch (err) {
      console.error("handleFinalize error:", err);
      toast.error(err instanceof Error ? err.message : "Failed to finalize");
    }
  };
 
  const formatAnswer = (answer: ARTAnswer["answer"]): string => {
    if (typeof answer === "boolean") return answer ? "Yes" : "No";
    if (Array.isArray(answer)) return (answer as string[]).join(", ");
    return String(answer);
  };

  const handleEditSave = async (questionId: string, newAnswer: string) => {
    if (!loan_id) return;
    try {
      await patchLmsQuestion(loan_id, { question_id: questionId, answer: newAnswer });
      // Update local artResult so the table reflects the new answer immediately
      setArtResult((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          decision_tree_agent_output: {
            ...prev.decision_tree_agent_output,
            answers: prev.decision_tree_agent_output.answers.map((a) =>
              a.question_id === questionId ? { ...a, answer: newAnswer } : a,
            ),
          },
        };
      });
      setEditedAnswers((prev) => ({ ...prev, [questionId]: newAnswer }));
      setEditMode((prev) => ({ ...prev, [questionId]: false }));
      toast.success("Answer updated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update answer");
    }
  };
 
  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <LoadingSpinner size="lg" message="Loading LMS data…" />
      </div>
    );
  }
 
  if (!lms)
    return (
      <p className="text-center text-gray-500 py-20">LMS record not found.</p>
    );
 
  const verdict = artResult?.stip_accumulation_agent_output?.verdict ?? "";
  const _v = verdict.toUpperCase();
  const isFaciallyComplete =
    (_v.includes("FACIALLY COMPLETE") && !_v.includes("FACIALLY INCOMPLETE")) ||
    _v.includes("HUMAN REVIEW REQUIRED");
  const canFinalize = checked1 && checked2 && checked3;
  const finalizedValue: boolean | null =
    finalized !== null ? finalized : (lms.decision?.facially_complete ?? null);
 
  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center gap-3">
        <button
          onClick={() => navigate('/Mortgage_Assistance/lms')}
          className="text-usb-navy hover:text-blue-900 text-sm font-medium"
        >
          ← Back to LMS
        </button>
        <span className="text-gray-300">|</span>
        <div className="border-l-4 border-usb-navy pl-3">
          <h1 className="text-2xl font-bold text-usb-navy">
            LMS – Case Review
          </h1>
          <p className="text-sm text-gray-500 mt-1">Loan ID: {lms.loan_id}</p>
        </div>
      </div>
 
      {/* LMS Data Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
        {/* Loan Info */}
        <div className="bg-white rounded-xl shadow-sm border border-[#E2E8F0] p-5">
          <h2 className="text-sm font-semibold text-usb-navy mb-3 uppercase tracking-wide">
            Loan Info
          </h2>
          <dl className="space-y-2 text-sm">
            <Row
              label="Loan ID"
              value={<span className="font-mono">{lms.loan_id}</span>}
            />
            <Row
              label="FC Sale Date"
              value={
                lms.fc_sale_date
                  ? new Date(lms.fc_sale_date).toLocaleDateString()
                  : undefined
              }
            />
            <Row label="Investor Type" value={lms.investor_type} />
            <Row
              label="Investor Status"
              value={
                lms.investor_status !== undefined
                  ? lms.investor_status
                    ? "Active"
                    : "Inactive"
                  : undefined
              }
            />
          </dl>
        </div>
 
        {/* Intake */}
        <div className="bg-white rounded-xl shadow-sm border border-[#E2E8F0] p-5">
          <h2 className="text-sm font-semibold text-usb-navy mb-3 uppercase tracking-wide">
            Intake Details
          </h2>
          {lms.intake ? (
            <dl className="space-y-2 text-sm">
              <Row label="Hardship Reason" value={lms.intake.hardship_reason} />
              <Row
                label="Desired Workflow"
                value={lms.intake.desired_workflow}
              />
              <Row
                label="Review Start"
                value={
                  lms.intake.review_start_date
                    ? new Date(
                        lms.intake.review_start_date,
                      ).toLocaleDateString()
                    : undefined
                }
              />
              <Row
                label="Reasonable Date"
                value={
                  lms.intake.reasonable_date
                    ? new Date(lms.intake.reasonable_date).toLocaleDateString()
                    : undefined
                }
              />
            </dl>
          ) : (
            <p className="text-sm text-gray-400">No intake data.</p>
          )}
        </div>
 
        {/* Decision */}
        {decisionRevealed && (
          <div className="bg-white rounded-xl shadow-sm border border-[#E2E8F0] p-5">
            <h2 className="text-sm font-semibold text-usb-navy mb-3 uppercase tracking-wide">
              Decision Summary
            </h2>
            {lms.decision ? (
              <dl className="space-y-2 text-sm">
                <Row
                  label="Verdict"
                  value={
                    lms.decision.verdict ? (
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                          lms.decision.facially_complete
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {lms.decision.verdict}
                      </span>
                    ) : undefined
                  }
                />
                <Row label="Verdict Reason" value={lms.decision.verdict_reason ?? undefined} />
                <Row
                  label="Overall Confidence"
                  value={
                    lms.decision.overall_confidence != null
                      ? `${Math.round(lms.decision.overall_confidence * 100)}%`
                      : undefined
                  }
                />
                <Row
                  label="Facially Complete"
                  value={
                    lms.decision.facially_complete !== undefined && lms.decision.facially_complete !== null ? (
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                          lms.decision.facially_complete
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {lms.decision.facially_complete ? "Yes" : "No"}
                      </span>
                    ) : undefined
                  }
                />
                <Row
                  label="Stip Count"
                  value={lms.decision.stip_count?.toString()}
                />
                {lms.decision.summary && (
                  <Row
                    label="Summary"
                    value={`${lms.decision.summary.passed} passed / ${lms.decision.summary.failed} failed / ${lms.decision.summary.total_questions} total`}
                  />
                )}
              </dl>
            ) : (
              <p className="text-sm text-gray-400">No decision yet.</p>
            )}
          </div>
        )}
      </div>
 
      {/* Run ART Tool */}
      {artStep === "idle" && (
        <div className="mb-6">
          <button
            onClick={handleRunART}
            className="bg-usb-navy text-white font-bold px-8 py-3 rounded-xl hover:bg-blue-900 transition-colors text-base shadow-sm"
          >
            ▶ Run ART Tool
          </button>
        </div>
      )}
 
      {/* ART Progress Modal */}
      <ProgressModal
        isOpen={artStep === "orchestrate"}
        title="Running ART Tool"
        stepText={artProgressText}
        progress={artProgress}
        estimatedTime="up to 5 minutes"
      />
 
      {/* ART Results */}
      {artStep === "done" && artResult && (
        <ARTResults
          artResult={artResult}
          loanId={loan_id!}
          isFaciallyComplete={isFaciallyComplete}
          editMode={editMode}
          editValues={editValues}
          editedAnswers={editedAnswers}
          checked1={checked1}
          checked2={checked2}
          checked3={checked3}
          canFinalize={canFinalize}
          finalized={finalizedValue}
          setEditMode={setEditMode}
          setEditValues={setEditValues}
          setChecked1={setChecked1}
          setChecked2={setChecked2}
          setChecked3={setChecked3}
          handleFinalize={handleFinalize}
          handleEditSave={handleEditSave}
          formatAnswer={formatAnswer}
        />
      )}
    </div>
  );
};
 
// ---- ART Results sub-component ----
interface ARTResultsProps {
  artResult: ARTOrchestratorOutput;
  loanId: string;
  isFaciallyComplete: boolean;
  editMode: Record<string, boolean>;
  editValues: Record<string, string>;
  editedAnswers: Record<string, string>;
  checked1: boolean;
  checked2: boolean;
  checked3: boolean;
  canFinalize: boolean;
  finalized: boolean | null;
  setEditMode: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  setEditValues: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  setChecked1: React.Dispatch<React.SetStateAction<boolean>>;
  setChecked2: React.Dispatch<React.SetStateAction<boolean>>;
  setChecked3: React.Dispatch<React.SetStateAction<boolean>>;
  // FIX 6: Signature now matches the actual handleFinalize(complete: boolean)
  handleFinalize: (complete: boolean) => void;
  handleEditSave: (questionId: string, newAnswer: string) => Promise<void>;
  formatAnswer: (a: ARTAnswer["answer"]) => string;
}
 
const ARTResults: React.FC<ARTResultsProps> = ({
  artResult,
  loanId,
  isFaciallyComplete,
  editMode,
  editValues,
  editedAnswers,
  checked1,
  checked2,
  checked3,
  canFinalize,
  finalized,
  setEditMode,
  setEditValues,
  setChecked1,
  setChecked2,
  setChecked3,
  handleFinalize,
  handleEditSave,
  formatAnswer,
}) => {
  const stip = artResult.stip_accumulation_agent_output;
  const dt = artResult.decision_tree_agent_output;
 
  // FIX: Calculate counts from actual answers, not stip_accumulation summary
 
  const failedCount = stip.stip_list.length;
  const passedCount = dt.answers.filter(
    (a) =>
      a.answer !== null &&
      !stip.stip_list.some((s) => s.question_id === a.question_id),
  ).length;
 
  // Total = all answered questions (exclude null/skipped)
  const totalQuestions = dt.answers.filter((a) => a.answer !== null).length;
 
  const lowConfidenceCount = dt.answers.filter(
    (a) => a.confidence < 0.9,
  ).length;
 
  return (
    <div className="space-y-6">
      {/* Summary Card */}
      <div className="bg-white rounded-xl shadow-sm border border-[#E2E8F0] p-6">
        <div className="flex flex-wrap gap-4 items-start">
          <div>
            <span
              className={`inline-block px-4 py-1.5 rounded-full text-sm font-bold ${
                isFaciallyComplete
                  ? "bg-green-100 text-green-800"
                  : "bg-red-100 text-red-800"
              }`}
            >
              {stip.verdict}
            </span>
            <p className="text-xs text-gray-500 mt-1">{stip.verdict_reason}</p>
          </div>
          <div className="flex gap-6 flex-wrap text-sm">
            <Stat label="Borrower" value={stip.borrower_name} />
            <Stat label="Evaluated" value={stip.evaluation_date} />
            <Stat
              label="Overall Confidence"
              value={`${Math.round(stip.overall_confidence * 100)}%`}
            />
            {/* FIX: Use calculated counts from dt.answers */}
            <Stat label="Total Questions" value={totalQuestions.toString()} />
            <Stat
              label="Passed"
              value={
                <span className="text-green-700 font-semibold">
                  {passedCount}
                </span>
              }
            />
            <Stat
              label="Stips"
              value={
                <span className="text-red-700 font-semibold">
                  {failedCount}
                </span>
              }
            />
            <Stat
              label="Low Confidence"
              value={
                <span className="text-amber-700 font-semibold">
                  {lowConfidenceCount}
                </span>
              }
            />
          </div>
        </div>
      </div>
 
      {/* Q&A Table */}
      <div className="bg-white rounded-xl shadow-sm border border-[#E2E8F0] overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between flex-wrap gap-3">
          <h2 className="font-semibold text-usb-navy">Q&amp;A Review</h2>
          {lowConfidenceCount > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs text-amber-700 font-medium bg-amber-50 border border-amber-200 px-2 py-1 rounded">
                ⚠ {lowConfidenceCount} low-confidence row{lowConfidenceCount !== 1 ? 's' : ''} — verify with:
              </span>
              <button
                onClick={() => window.open(`/mir/${loanId}`, "_blank")}
                className="text-xs bg-usb-navy text-white px-3 py-1 rounded hover:bg-blue-900"
              >
                📄 View MIR
              </button>
              <button
                onClick={() => window.open(`/msp/${loanId}`, "_blank")}
                className="text-xs bg-usb-navy text-white px-3 py-1 rounded hover:bg-blue-900"
              >
                🖥 View MSP
              </button>
            </div>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-usb-lightblue text-usb-navy font-semibold text-left">
                <th className="px-4 py-3 w-28">Question ID</th>
                <th className="px-4 py-3">Question</th>
                <th className="px-4 py-3 w-40">Answer</th>
                <th className="px-4 py-3 w-32">Confidence</th>
                <th className="px-4 py-3">Explanation</th>
                <th className="px-4 py-3 w-48">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {dt.answers.map((ans) => {
                const isEditing = editMode[ans.question_id];
                const isEdited = !!editedAnswers[ans.question_id];
                const displayAnswer = isEdited
                  ? editedAnswers[ans.question_id]
                  : formatAnswer(ans.answer);
                const rowBg =
                  ans.confidence < 0.8
                    ? "bg-red-50 hover:bg-red-100"
                    : ans.confidence < 0.9
                    ? "bg-amber-50 hover:bg-amber-100"
                    : "hover:bg-usb-gray";

                return (
                  <tr
                    key={ans.question_id}
                    className={`transition-colors ${rowBg}`}
                  >
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">
                      {ans.question_id}
                    </td>
                    <td className="px-4 py-3 text-gray-800">{ans.question}</td>
                    <td className="px-4 py-3">
                      {isEditing ? (
                        <input
                          value={editValues[ans.question_id] ?? displayAnswer}
                          onChange={(e) =>
                            setEditValues((prev) => ({
                              ...prev,
                              [ans.question_id]: e.target.value,
                            }))
                          }
                          className="border border-gray-300 rounded px-2 py-1 text-xs w-full"
                        />
                      ) : (
                        <span>
                          {displayAnswer}
                          {isEdited && (
                            <span className="ml-1 text-xs text-amber-600 font-semibold">
                              (Edited)
                            </span>
                          )}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        <ConfidenceBadge confidence={ans.confidence} />
                        {ans.confidence < 0.8 && (
                          <span className="text-xs text-red-600 font-medium">
                            ⚠ Review Needed
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600 text-xs">
                      {ans.explanation}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {isEditing ? (
                          <>
                            <button
                              onClick={async () => {
                                const val = editValues[ans.question_id] ?? displayAnswer;
                                await handleEditSave(ans.question_id, val);
                              }}
                              className="text-xs bg-green-600 text-white px-2 py-1 rounded hover:bg-green-700"
                            >
                              💾 Save
                            </button>
                            <button
                              onClick={() =>
                                setEditMode((prev) => ({ ...prev, [ans.question_id]: false }))
                              }
                              className="text-xs bg-gray-300 text-gray-700 px-2 py-1 rounded hover:bg-gray-400"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => {
                                setEditMode((prev) => ({ ...prev, [ans.question_id]: true }));
                                setEditValues((prev) => ({
                                  ...prev,
                                  [ans.question_id]: formatAnswer(ans.answer),
                                }));
                              }}
                              className="text-xs bg-usb-navy text-white px-2 py-1 rounded hover:bg-blue-900"
                            >
                              Edit
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
 
      {/* Facial Completeness Decision */}
      <div className="bg-white rounded-xl shadow-sm border border-[#E2E8F0] p-6 space-y-5">
        {isFaciallyComplete ? (
          <div className="rounded-lg p-4 bg-green-50 border border-green-200">
            <p className="text-sm font-semibold text-green-800">
              🤖 AI suggests: This loan is Facially Complete. No stipulations
              required.
            </p>
          </div>
        ) : (
          <div className="border border-red-200 bg-red-50 rounded-xl p-4">
            <p className="text-red-700 font-semibold text-base mb-3">
              🤖 AI suggests: This loan is <strong>Facially Incomplete</strong>.{" "}
              {stip.stip_list.length} stipulation(s) required before review can
              proceed.
            </p>
            <div className="space-y-3">
              {stip.stip_list.map((s: Stip) => (
                <div
                  key={s.stip_id}
                  className="bg-white border border-red-100 rounded-lg p-3"
                >
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="text-xs font-bold bg-red-100 text-red-700 px-2 py-0.5 rounded">
                      {s.stip_id}
                    </span>
                    <span className="text-xs text-gray-500">
                      {s.question_id}
                    </span>
                    <span className="text-sm font-semibold text-gray-800">
                      {s.category}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 mb-1">
                    <span className="font-medium">Required: </span>
                    {s.document_required}
                  </p>
                  <p className="text-xs text-gray-500">{s.reason}</p>
                </div>
              ))}
            </div>
          </div>
        )}
 
        {/* Human Review Checklist */}
        <div>
          <h3 className="font-semibold text-usb-navy text-sm mb-3">
            Human Review Checklist
          </h3>
          <div className="space-y-2">
            {[
              {
                label: "I have reviewed all low-confidence answers",
                val: checked1,
                set: setChecked1,
              },
              {
                label: "I have verified documents in MIR",
                val: checked2,
                set: setChecked2,
              },
              {
                label: "I have verified system data in MSP",
                val: checked3,
                set: setChecked3,
              },
            ].map(({ label, val, set }, i) => (
              <label
                key={i}
                className={`flex items-center gap-2 text-sm cursor-pointer text-gray-700`}
              >
                <input
                  type="checkbox"
                  checked={finalized !== null ? true : val}
                  onChange={(e) => finalized === null && set(e.target.checked)}
                  disabled={finalized !== null}
                  className="w-4 h-4 accent-usb-navy"
                />
                {label}
              </label>
            ))}
          </div>
        </div>
 
        {/* Finalize buttons */}
        <div className="flex gap-3 flex-wrap items-center">
          {finalized !== null ? (
            <div
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm border ${
                finalized
                  ? "bg-green-100 text-green-800 border-green-300"
                  : "bg-red-100 text-red-800 border-red-300"
              }`}
            >
              {finalized
                ? "✅ Confirmed: Facially Complete"
                : "❌ Confirmed: Facially Incomplete"}
            </div>
          ) : (
            <>
              <button
                onClick={() => handleFinalize(true)}
                disabled={!canFinalize}
                className="bg-green-600 text-white font-semibold px-6 py-2.5 rounded-lg hover:bg-green-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                ✅ Confirm: Facially Complete
              </button>
              <button
                onClick={() => handleFinalize(false)}
                disabled={!canFinalize}
                className="bg-usb-red text-white font-semibold px-6 py-2.5 rounded-lg hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                ❌ Confirm: Facially Incomplete
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
 
const Row: React.FC<{ label: string; value?: React.ReactNode }> = ({
  label,
  value,
}) => (
  <div className="flex gap-2">
    <dt className="w-36 shrink-0 text-gray-500">{label}</dt>
    <dd className="text-gray-800 font-medium">
      {value ?? <span className="text-gray-400">—</span>}
    </dd>
  </div>
);
 
const Stat: React.FC<{ label: string; value: React.ReactNode }> = ({
  label,
  value,
}) => (
  <div>
    <p className="text-xs text-gray-500">{label}</p>
    <p className="font-semibold text-gray-800">{value}</p>
  </div>
);
 
export default LMSPage;