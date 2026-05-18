import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getBpmList, getBpmDetail, updateBpm, createBpm, deleteBpm, BPMResponse } from '../api/bpmApi';
import { assignLoan } from '../api/agentApi';
import { extractMaa } from '../api/documentDataExtractionApi';
import { createLmCase } from '../api/lmCaseApi';
import { api } from '../api/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { ProgressModal } from '../components/ProgressModal';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { getEvaluatorsByEmail } from '../api/evaluatorApi';

interface ModalState {
  open: boolean;
  loanId: string;
  step: 'assign' | 'update_eval' | 'analyze' | '';
}

const BPMPage: React.FC = () => {
  const navigate = useNavigate();
  const { role, email } = useAuth();
  const [loans, setLoans] = useState<BPMResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<ModalState>({ open: false, loanId: '', step: '' });
  const [assignedLoanIds, setAssignedLoanIds] = useState<Set<string>>(new Set());
  const [agentProgress, setAgentProgress] = useState(0);
  const [agentProgressText, setAgentProgressText] = useState('');
  const [resetting, setResetting] = useState(false);
  // ── CRUD modal state ─────────────────────────────────────────────────────
  const [crudModal, setCrudModal] = useState<'create' | 'edit' | null>(null);
  const [editLoan, setEditLoan] = useState<BPMResponse | null>(null);
  const [bpmForm, setBpmForm] = useState({
    loan_id: '', case_id: '', workflow: '', group_type: '', doc_type: '',
    status: '', doc_source: '', workflow_open_date: '', workflow_sla_date: '',
  });
  const [savingBpm, setSavingBpm] = useState(false);

  const handleResetDb = async () => {
    if (!window.confirm('Reset the entire database? This cannot be undone.')) return;
    setResetting(true);
    try {
      await api.post('/reset-db');
      sessionStorage.clear();
      toast.success('Database reset — reloading…');
      setTimeout(() => window.location.href = '/', 800);
    } catch {
      toast.error('Reset failed. Please try again.');
      setResetting(false);
    }
  };

  // ── CRUD handlers ─────────────────────────────────────────────────────────
  const openCreateBpm = () => {
    setBpmForm({ loan_id: '', case_id: '', workflow: '', group_type: '', doc_type: '', status: '', doc_source: '', workflow_open_date: '', workflow_sla_date: '' });
    setEditLoan(null);
    setCrudModal('create');
  };

  const openEditBpm = (loan: BPMResponse) => {
    setBpmForm({
      loan_id: loan.loan_id,
      case_id: loan.case_id,
      workflow: loan.workflow ?? '',
      group_type: loan.group_type ?? '',
      doc_type: loan.doc_type ?? '',
      status: loan.status ?? '',
      doc_source: loan.doc_source ?? '',
      workflow_open_date: loan.workflow_open_date ? loan.workflow_open_date.substring(0, 16) : '',
      workflow_sla_date: loan.workflow_sla_date ? loan.workflow_sla_date.substring(0, 16) : '',
    });
    setEditLoan(loan);
    setCrudModal('edit');
  };

  const handleSaveBpm = async () => {
    setSavingBpm(true);
    try {
      const payload = {
        ...bpmForm,
        workflow_open_date: bpmForm.workflow_open_date || undefined,
        workflow_sla_date: bpmForm.workflow_sla_date || undefined,
      };
      if (crudModal === 'create') {
        const res = await createBpm(payload);
        setLoans((prev) => [...prev, res.data]);
        toast.success('BPM record created');
      } else if (editLoan) {
        const res = await updateBpm(editLoan.loan_id, payload);
        setLoans((prev) => prev.map((l) => l.loan_id === editLoan.loan_id ? res.data : l));
        toast.success('BPM record updated');
      }
      setCrudModal(null);
    } catch {
      toast.error(`Failed to ${crudModal === 'create' ? 'create' : 'update'} BPM record`);
    } finally {
      setSavingBpm(false);
    }
  };

  const handleDeleteBpm = async (loan: BPMResponse) => {
    if (!window.confirm(`Delete loan ${loan.loan_id}? This cannot be undone.`)) return;
    try {
      await deleteBpm(loan.loan_id);
      setLoans((prev) => prev.filter((l) => l.loan_id !== loan.loan_id));
      toast.success('BPM record deleted');
    } catch {
      toast.error('Failed to delete BPM record');
    }
  };

  useEffect(() => {
    if (role === 'evaluator') {
      getEvaluatorsByEmail(email)
        .then((records) => {
          const loanIds = [...new Set(records.map((r) => r.loan_id).filter(Boolean))];
          return Promise.allSettled(loanIds.map((id) => getBpmDetail(id)));
        })
        .then((results) => {
          if (!results) return;
          const found = (results as PromiseSettledResult<{ data: BPMResponse }>[]).filter(
            (r): r is PromiseFulfilledResult<{ data: BPMResponse }> => r.status === 'fulfilled'
          ).map((r) => r.value.data);
          setLoans(found);
        })
        .catch(() => toast.error('Failed to load your assigned loans'))
        .finally(() => setLoading(false));
      return;
    }
    getBpmList()
      .then((res) => setLoans(res.data))
      .catch(() => toast.error('Failed to load BPM list'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAssign = async (loan: BPMResponse) => {
    setAgentProgress(0);
    setAgentProgressText('Starting assignment...');
    setModal({ open: true, loanId: loan.loan_id, step: 'assign' });

    try {
      // Step 1 of 3 — Task Assignment Agent
      setAgentProgressText('Step 1 of 3: Running Task Assignment Agent...');
      setAgentProgress(10);
      let assignedName = '';
      try {
        const res = await assignLoan(loan.loan_id);
        assignedName = res.data.assigned_user_name ?? '';
        setLoans((prev) =>
          prev.map((l) =>
            l.loan_id === loan.loan_id
              ? { ...l, assigned_user_id: res.data.assigned_user_id, assigned_user_name: assignedName }
              : l,
          ),
        );
        setAgentProgress(33);
      } catch (err) {
        if (axios.isAxiosError(err) && err.code === 'ECONNABORTED') {
          toast.error('Agent timed out. Please try again.');
        } else {
          toast.error('Assignment agent failed. Please try again.');
        }
        setModal({ open: false, loanId: '', step: '' });
        return;
      }

      // Step 2 of 3 — Document Data Extraction
      setModal({ open: true, loanId: loan.loan_id, step: 'analyze' });
      setAgentProgressText('Step 2 of 3: Running Document Data Extraction...');
      setAgentProgress(40);
      try {
        await extractMaa(loan.loan_id);
        setAgentProgress(66);
      } catch (err) {
        console.error('Document extraction failed (non-blocking):', err);
        setAgentProgress(66);
      }

      // Step 3 of 3 — LM Case Eligibility Evaluation
      setAgentProgressText('Step 3 of 3: Running LM Case Eligibility Evaluation...');
      setAgentProgress(75);
      try {
        await createLmCase(loan.loan_id);
        setAgentProgress(100);
        setAgentProgressText('All steps complete!');
      } catch (err) {
        console.error('LM case creation failed (non-blocking):', err);
        setAgentProgress(100);
        setAgentProgressText('All steps complete!');
      }

      setModal({ open: false, loanId: '', step: '' });
      setAssignedLoanIds((prev) => new Set(prev).add(loan.loan_id));
      toast.success(assignedName ? `Loan ${loan.loan_id} assigned to ${assignedName}!` : `Loan ${loan.loan_id} assigned successfully!`);
    } catch {
      toast.error('Unexpected error. Please try again.');
      setModal({ open: false, loanId: '', step: '' });
    }
  };

  const statusBadge = (status?: string) => {
    if (!status) return <span className="text-gray-400">—</span>;
    const color =
      status.toLowerCase().includes('complete')
        ? 'bg-green-100 text-green-800'
        : status.toLowerCase().includes('pending')
        ? 'bg-amber-100 text-amber-800'
        : 'bg-gray-100 text-gray-700';
    return (
      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${color}`}>{status}</span>
    );
  };

  return (
    <div>
      {/* Page header */}
      <div className="mb-6 flex items-center justify-between">
        <div className="border-l-4 border-usb-navy pl-4">
          <h1 className="text-2xl font-bold text-usb-navy">BPM – Loan Queue</h1>
          <p className="text-sm text-gray-500 mt-1">All active mortgage assistance cases</p>
        </div>
        {role === 'admin' && (
          <div className="flex gap-3">
            <button
              onClick={openCreateBpm}
              className="flex items-center gap-2 bg-usb-navy text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-blue-900 transition-colors shadow-sm"
            >
              + Create BPM
            </button>
            <button
              onClick={handleResetDb}
              disabled={resetting}
              className="flex items-center gap-2 bg-red-600 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
            >
              {resetting ? '⏳ Resetting…' : '🔄 Reset DB'}
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <LoadingSpinner size="lg" message="Loading loans…" />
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
                  <th className="px-4 py-3">Pkg Status</th>
                  <th className="px-4 py-3">SLA Date</th>
                  <th className="px-4 py-3">Assigned To</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loans.map((loan) => (
                  <tr key={loan.loan_id} className="hover:bg-usb-gray transition-colors">
                    <td className="px-4 py-3 font-mono text-usb-navy font-medium">{loan.loan_id}</td>
                    <td className="px-4 py-3 text-gray-700">{loan.case_id}</td>
                    <td className="px-4 py-3 text-gray-700">{loan.workflow ?? '—'}</td>
                    <td className="px-4 py-3 text-gray-700">{loan.group_type ?? '—'}</td>
                    <td className="px-4 py-3">{statusBadge(loan.status)}</td>
                    <td className="px-4 py-3 text-gray-700">{loan.package_status ?? '—'}</td>
                    <td className="px-4 py-3 text-gray-700">
                      {loan.workflow_sla_date
                        ? new Date(loan.workflow_sla_date).toLocaleDateString()
                        : '—'}
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      {loan.assigned_user_name ?? '—'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2 flex-wrap">
                        {role === 'evaluator' ? (
                          <button
                            onClick={() => navigate(`/Mortgage_Assistance/bpm/${loan.loan_id}`)}
                            className="bg-usb-navy text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-blue-900 transition-colors whitespace-nowrap"
                          >
                            Open BPM
                          </button>
                        ) : (
                          <>
                            {loan.assigned_user_name || assignedLoanIds.has(loan.loan_id) ? (
                              <button
                                disabled
                                className="bg-green-100 text-green-700 border border-green-300 text-xs font-semibold px-3 py-1.5 rounded-lg cursor-default whitespace-nowrap"
                              >
                                ✓ Assigned
                              </button>
                            ) : (
                              <button
                                onClick={() => handleAssign(loan)}
                                disabled={modal.open && modal.loanId === loan.loan_id}
                                className="bg-usb-navy text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-blue-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                              >
                                {modal.open && modal.loanId === loan.loan_id ? 'Assigning…' : 'Assign to Evaluator'}
                              </button>
                            )}
                            <button onClick={() => openEditBpm(loan)} className="bg-blue-50 text-blue-600 border border-blue-200 text-xs font-semibold px-2.5 py-1.5 rounded hover:bg-blue-100 transition-colors">Edit</button>
                            <button onClick={() => handleDeleteBpm(loan)} className="bg-red-50 text-red-600 border border-red-200 text-xs font-semibold px-2.5 py-1.5 rounded hover:bg-red-100 transition-colors">Delete</button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {loans.length === 0 && (
                  <tr>
                    <td colSpan={9} className="px-4 py-12 text-center text-gray-400">
                      No loans found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* BPM Create / Edit Modal */}
      {crudModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-bold text-usb-navy mb-4">
              {crudModal === 'create' ? 'Create BPM Record' : 'Edit BPM Record'}
            </h2>
            <div className="grid grid-cols-2 gap-4 mb-5">
              <BF label="Loan ID *" value={bpmForm.loan_id} onChange={(v) => setBpmForm((f) => ({ ...f, loan_id: v }))} disabled={crudModal === 'edit'} />
              <BF label="Case ID *" value={bpmForm.case_id} onChange={(v) => setBpmForm((f) => ({ ...f, case_id: v }))} disabled={crudModal === 'edit'} />
              <BF label="Workflow" value={bpmForm.workflow} onChange={(v) => setBpmForm((f) => ({ ...f, workflow: v }))} />
              <BF label="Group Type" value={bpmForm.group_type} onChange={(v) => setBpmForm((f) => ({ ...f, group_type: v }))} />
              <BF label="Doc Type" value={bpmForm.doc_type} onChange={(v) => setBpmForm((f) => ({ ...f, doc_type: v }))} />
              <BF label="Status" value={bpmForm.status} onChange={(v) => setBpmForm((f) => ({ ...f, status: v }))} />
              <BF label="Doc Source" value={bpmForm.doc_source} onChange={(v) => setBpmForm((f) => ({ ...f, doc_source: v }))} />
              <BF label="Workflow Open Date" value={bpmForm.workflow_open_date} onChange={(v) => setBpmForm((f) => ({ ...f, workflow_open_date: v }))} type="datetime-local" />
              <BF label="SLA Date" value={bpmForm.workflow_sla_date} onChange={(v) => setBpmForm((f) => ({ ...f, workflow_sla_date: v }))} type="datetime-local" />
            </div>
            <div className="flex gap-3">
              <button onClick={handleSaveBpm} disabled={savingBpm || !bpmForm.loan_id || !bpmForm.case_id}
                className="flex-1 bg-usb-navy text-white font-semibold py-2.5 rounded-lg hover:bg-blue-900 disabled:opacity-50 disabled:cursor-not-allowed text-sm transition-colors">
                {savingBpm ? 'Saving…' : crudModal === 'create' ? 'Create' : 'Save Changes'}
              </button>
              <button onClick={() => setCrudModal(null)}
                className="flex-1 border border-gray-300 text-gray-700 font-semibold py-2.5 rounded-lg hover:bg-gray-50 text-sm transition-colors">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Agent progress modal */}
      <ProgressModal
        isOpen={modal.open}
        title={`Assigning Loan ${modal.loanId}`}
        stepText={agentProgressText}
        progress={agentProgress}
        estimatedTime="up to 5 minutes"
      />
    </div>
  );
};

export default BPMPage;

// Compact form field helper used in the BPM CRUD modal
const BF: React.FC<{
  label: string;
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
  type?: string;
}> = ({ label, value, onChange, disabled, type = 'text' }) => (
  <div>
    <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-usb-navy disabled:bg-gray-50"
    />
  </div>
);
