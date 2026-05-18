import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getBpmList, BPMResponse } from '../api/bpmApi';
import { getEvaluators } from '../api/evaluatorApi';
import { EvaluatorRecord } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { ProgressModal } from '../components/ProgressModal';
import { assignLoan } from '../api/agentApi';
import { extractMaa } from '../api/documentDataExtractionApi';
import { createLmCase } from '../api/lmCaseApi';

const AdminHomePage: React.FC = () => {
  const navigate = useNavigate();
  const [loans, setLoans] = useState<BPMResponse[]>([]);
  const [evaluators, setEvaluators] = useState<EvaluatorRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [assignModal, setAssignModal] = useState<{ open: boolean; loan: BPMResponse | null }>({
    open: false,
    loan: null,
  });
  const [selectedEvalId, setSelectedEvalId] = useState('');
  const [assigning, setAssigning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressText, setProgressText] = useState('');

  useEffect(() => {
    Promise.all([getBpmList(), getEvaluators()])
      .then(([bpmRes, evalRes]) => {
        setLoans(bpmRes.data);
        setEvaluators(Array.isArray(evalRes.data) ? evalRes.data : []);
      })
      .catch(() => toast.error('Failed to load dashboard data'))
      .finally(() => setLoading(false));
  }, []);

  const openAssign = (loan: BPMResponse) => {
    setSelectedEvalId('');
    setAssignModal({ open: true, loan });
  };

  const handleAssign = async () => {
    if (!assignModal.loan || !selectedEvalId) return;
    const loan_id = assignModal.loan.loan_id;
    setAssignModal({ open: false, loan: null });
    setAssigning(true);
    setProgress(5);
    try {
      // Step 1 of 3 — Task assignment agent
      setProgressText('Step 1 of 3: Running task assignment agent…');
      setProgress(10);
      const assignRes = await assignLoan(loan_id);
      const assignedName = assignRes.data.assigned_user_name ?? '';
      setLoans((prev) =>
        prev.map((l) =>
          l.loan_id === loan_id
            ? { ...l, assigned_user_id: assignRes.data.assigned_user_id, assigned_user_name: assignedName }
            : l,
        ),
      );
      setProgress(33);

      // Step 2 of 3 — Document data extraction
      setProgressText('Step 2 of 3: Running document data extraction…');
      setProgress(40);
      await extractMaa(loan_id);
      setProgress(66);

      // Step 3 of 3 — LM Case eligibility evaluation
      setProgressText('Step 3 of 3: Running LM Case eligibility evaluation…');
      setProgress(75);
      await createLmCase(loan_id);
      setProgress(100);
      setProgressText('All steps complete!');

      toast.success(assignedName ? `Assigned to ${assignedName} — all agents completed` : 'All agents completed');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'An error occurred';
      toast.error(`Assignment failed: ${msg}`);
      setProgress(0);
    } finally {
      setTimeout(() => {
        setAssigning(false);
        setProgress(0);
        setProgressText('');
      }, 1500);
    }
  };

  const unassigned = loans.filter((l) => !l.assigned_user_name);
  const assigned = loans.filter((l) => l.assigned_user_name);

  return (
    <div>
      {/* Header */}
      <div className="mb-6 border-l-4 border-usb-navy pl-4">
        <h1 className="text-2xl font-bold text-usb-navy">Admin Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">
          Assign evaluators to active BPM cases
        </p>
      </div>

      {/* Stats row */}
      {!loading && (
        <div className="grid grid-cols-3 gap-4 mb-6">
          <StatCard label="Total Cases" value={loans.length} color="bg-usb-navy" />
          <StatCard label="Unassigned" value={unassigned.length} color="bg-amber-500" />
          <StatCard label="Assigned" value={assigned.length} color="bg-green-600" />
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <LoadingSpinner size="lg" message="Loading cases…" />
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-[#E2E8F0] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-usb-lightblue text-usb-navy font-semibold text-left">
                  <th className="px-4 py-3">Loan ID</th>
                  <th className="px-4 py-3">Case ID</th>
                  <th className="px-4 py-3">Workflow</th>
                  <th className="px-4 py-3">Group Type</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">SLA Date</th>
                  <th className="px-4 py-3">Assigned To</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loans.map((loan) => (
                  <tr key={loan.loan_id} className="hover:bg-usb-gray transition-colors">
                    <td className="px-4 py-3 font-mono text-usb-navy font-medium">
                      {loan.loan_id}
                    </td>
                    <td className="px-4 py-3 text-gray-700">{loan.case_id}</td>
                    <td className="px-4 py-3 text-gray-700">{loan.workflow ?? '—'}</td>
                    <td className="px-4 py-3 text-gray-700">{loan.group_type ?? '—'}</td>
                    <td className="px-4 py-3 text-gray-700">{loan.status ?? '—'}</td>
                    <td className="px-4 py-3 text-gray-700">
                      {loan.workflow_sla_date
                        ? new Date(loan.workflow_sla_date).toLocaleDateString()
                        : '—'}
                    </td>
                    <td className="px-4 py-3">
                      {loan.assigned_user_name ? (
                        <span className="font-medium text-gray-800">
                          {loan.assigned_user_name}
                        </span>
                      ) : (
                        <span className="text-amber-500 font-medium">Unassigned</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2 flex-wrap">
                        {loan.assigned_user_name ? (
                          <>
                            <button
                              disabled
                              className="bg-green-100 text-green-700 text-xs font-semibold px-3 py-1.5 rounded-lg cursor-not-allowed"
                            >
                              ✓ Assigned
                            </button>
                            <button
                              onClick={() => navigate(`/Mortgage_Assistance/bpm/${loan.loan_id}`)}
                              className="bg-usb-navy text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-blue-900 transition-colors"
                            >
                              Open BPM
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => openAssign(loan)}
                            className="bg-usb-navy text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-blue-900 transition-colors whitespace-nowrap"
                          >
                            Assign to Evaluator
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {loans.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-4 py-12 text-center text-gray-400">
                      No BPM cases found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Progress Modal */}
      <ProgressModal
        isOpen={assigning}
        title="Processing Assignment"
        stepText={progressText}
        progress={progress}
        estimatedTime="1–2 minutes"
      />

      {/* Assign Modal */}
      {assignModal.open && assignModal.loan && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-lg font-bold text-usb-navy mb-1">Assign Evaluator</h2>
            <p className="text-sm text-gray-500 mb-4">
              Loan: <span className="font-mono font-medium text-usb-navy">{assignModal.loan.loan_id}</span>
              {' '}· Case: {assignModal.loan.case_id}
            </p>

            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Select Evaluator
            </label>
            <select
              value={selectedEvalId}
              onChange={(e) => setSelectedEvalId(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-usb-navy mb-5"
            >
              <option value="">— Choose an evaluator —</option>
              {evaluators.map((ev) => (
                <option key={ev.id} value={String(ev.id)}>
                  {ev.name} ({ev.email}){ev.level ? ` · Level ${ev.level}` : ''}
                </option>
              ))}
            </select>

            <div className="flex gap-3">
              <button
                onClick={handleAssign}
                disabled={assigning || !selectedEvalId}
                className="flex-1 bg-usb-navy text-white font-semibold py-2.5 rounded-lg hover:bg-blue-900 disabled:opacity-50 disabled:cursor-not-allowed text-sm transition-colors"
              >
                {assigning ? 'Assigning…' : 'Confirm Assignment'}
              </button>
              <button
                onClick={() => setAssignModal({ open: false, loan: null })}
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

const StatCard: React.FC<{ label: string; value: number; color: string }> = ({
  label,
  value,
  color,
}) => (
  <div className="bg-white rounded-xl shadow-sm border border-[#E2E8F0] p-5 flex items-center gap-4">
    <div className={`${color} w-12 h-12 rounded-xl flex items-center justify-center text-white text-xl font-bold shrink-0`}>
      {value}
    </div>
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-lg font-bold text-usb-navy">{value}</p>
    </div>
  </div>
);

export default AdminHomePage;
