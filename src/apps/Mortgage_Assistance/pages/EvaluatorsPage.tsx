import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  getEvaluators,
  createEvaluator,
  updateEvaluator,
  deleteEvaluator,
} from '../api/evaluatorApi';
import { EvaluatorRecord } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

type ModalMode = 'create' | 'edit' | null;

const INIT_FORM = {
  user_id: '',
  name: '',
  email: '',
  level: '1',
  loan_id: '',
  case_id: '',
  loan_status: 'IN_PROGRESS',
  assigned_date: '',
  sla_date: '',
};

const EvaluatorsPage: React.FC = () => {
  const [evaluators, setEvaluators] = useState<EvaluatorRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<ModalMode>(null);
  const [editTarget, setEditTarget] = useState<EvaluatorRecord | null>(null);
  const [form, setForm] = useState(INIT_FORM);
  const [saving, setSaving] = useState(false);

  const fetchAll = () => {
    setLoading(true);
    getEvaluators()
      .then((res) => setEvaluators(Array.isArray(res.data) ? res.data : []))
      .catch(() => toast.error('Failed to load evaluators'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchAll(); }, []);

  const openCreate = () => {
    setForm(INIT_FORM);
    setEditTarget(null);
    setModal('create');
  };

  const openEdit = (ev: EvaluatorRecord) => {
    setEditTarget(ev);
    setForm({
      user_id: String(ev.user_id),
      name: ev.name,
      email: ev.email,
      level: String(ev.level ?? 1),
      loan_id: ev.loan_id ?? '',
      case_id: ev.case_id ?? '',
      loan_status: ev.loan_status ?? 'IN_PROGRESS',
      assigned_date: ev.assigned_date ? ev.assigned_date.substring(0, 10) : '',
      sla_date: ev.sla_date ? ev.sla_date.substring(0, 10) : '',
    });
    setModal('edit');
  };

  const handleSave = async () => {
    if (!form.user_id || !form.name || !form.email) {
      toast.error('User ID, Name and Email are required.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        user_id: Number(form.user_id),
        name: form.name,
        email: form.email,
        level: Number(form.level) || 1,
        loan_id: form.loan_id || undefined,
        case_id: form.case_id || undefined,
        loan_status: form.loan_status || undefined,
        assigned_date: form.assigned_date ? new Date(form.assigned_date).toISOString() : undefined,
        sla_date: form.sla_date ? new Date(form.sla_date).toISOString() : undefined,
        ticket_close_date: undefined,
      };
      if (modal === 'create') {
        await createEvaluator(payload as unknown as Omit<EvaluatorRecord, 'id'>);
        toast.success('Evaluator created');
      } else if (editTarget) {
        await updateEvaluator(editTarget.id, payload);
        toast.success('Evaluator updated');
      }
      setModal(null);
      fetchAll();
    } catch {
      toast.error(`Failed to ${modal === 'create' ? 'create' : 'update'} evaluator`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (ev: EvaluatorRecord) => {
    if (!window.confirm(`Delete evaluator "${ev.name}" (ID: ${ev.id})? This cannot be undone.`))
      return;
    try {
      await deleteEvaluator(ev.id);
      toast.success('Evaluator deleted');
      fetchAll();
    } catch {
      toast.error('Failed to delete evaluator');
    }
  };

  const statusBadge = (status?: string) => {
    if (!status) return <span className="text-gray-400">—</span>;
    const color =
      status === "COMPLETED"
        ? "bg-green-100 text-green-800"
        : status === "IN_PROGRESS" || status === "In Progress"
          ? "bg-blue-100 text-blue-800"
          : "bg-gray-100 text-gray-700";
    return (
      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${color}`}>
        {status}
      </span>
    );
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div className="border-l-4 border-usb-navy pl-4">
          <h1 className="text-2xl font-bold text-usb-navy">Evaluators</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage evaluator accounts and loan assignments
          </p>
        </div>
        <button
          onClick={openCreate}
          className="bg-usb-navy text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-blue-900 transition-colors shadow-sm"
        >
          + New Evaluator
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <LoadingSpinner size="lg" message="Loading evaluators…" />
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-[#E2E8F0] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-usb-lightblue text-usb-navy font-semibold text-left">
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Level</th>
                  <th className="px-4 py-3">Loan ID</th>
                  <th className="px-4 py-3">Case ID</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Assigned Date</th>
                  <th className="px-4 py-3">SLA Date</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {evaluators.map((ev) => (
                  <tr key={ev.id} className="hover:bg-usb-gray transition-colors">
                    <td className="px-4 py-3 text-gray-500">{ev.id}</td>
                    <td className="px-4 py-3 font-medium text-gray-800">{ev.name}</td>
                    <td className="px-4 py-3 text-gray-600">{ev.email}</td>
                    <td className="px-4 py-3 text-gray-600">{ev.level ?? '—'}</td>
                    <td className="px-4 py-3 font-mono text-usb-navy">{ev.loan_id ?? '—'}</td>
                    <td className="px-4 py-3 text-gray-600">{ev.case_id ?? '—'}</td>
                    <td className="px-4 py-3">{statusBadge(ev.loan_status)}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {ev.assigned_date
                        ? new Date(ev.assigned_date).toLocaleDateString()
                        : '—'}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {ev.sla_date ? new Date(ev.sla_date).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => openEdit(ev)}
                          className="bg-usb-navy text-white text-xs font-semibold px-2.5 py-1.5 rounded hover:bg-blue-900 transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(ev)}
                          className="bg-red-50 text-red-600 border border-red-200 text-xs font-semibold px-2.5 py-1.5 rounded hover:bg-red-100 transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {evaluators.length === 0 && (
                  <tr>
                    <td colSpan={10} className="px-4 py-12 text-center text-gray-400">
                      No evaluators found. Create one to get started.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-bold text-usb-navy mb-4">
              {modal === 'create' ? 'New Evaluator' : `Edit — ${editTarget?.name}`}
            </h2>
            <div className="grid grid-cols-2 gap-4 mb-5">
              <Field label="User ID *" type="number" value={form.user_id} onChange={(v) => setForm((f) => ({ ...f, user_id: v }))} />
              <Field label="Name *" value={form.name} onChange={(v) => setForm((f) => ({ ...f, name: v }))} />
              <Field label="Email *" type="email" value={form.email} onChange={(v) => setForm((f) => ({ ...f, email: v }))} />
              <Field label="Level" type="number" value={form.level} onChange={(v) => setForm((f) => ({ ...f, level: v }))} />
              <Field label="Loan ID" value={form.loan_id} onChange={(v) => setForm((f) => ({ ...f, loan_id: v }))} />
              <Field label="Case ID" value={form.case_id} onChange={(v) => setForm((f) => ({ ...f, case_id: v }))} />
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Loan Status</label>
                <select
                  value={form.loan_status}
                  onChange={(e) => setForm((f) => ({ ...f, loan_status: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-usb-navy"
                >
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="PENDING">Pending</option>
                </select>
              </div>
              <Field label="Assigned Date" type="date" value={form.assigned_date} onChange={(v) => setForm((f) => ({ ...f, assigned_date: v }))} />
              <Field label="SLA Date" type="date" value={form.sla_date} onChange={(v) => setForm((f) => ({ ...f, sla_date: v }))} />
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 bg-usb-navy text-white font-semibold py-2.5 rounded-lg hover:bg-blue-900 disabled:opacity-50 disabled:cursor-not-allowed text-sm transition-colors"
              >
                {saving ? 'Saving…' : modal === 'create' ? 'Create Evaluator' : 'Save Changes'}
              </button>
              <button
                onClick={() => setModal(null)}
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

const Field: React.FC<{
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}> = ({ label, value, onChange, type = 'text' }) => (
  <div>
    <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-usb-navy"
    />
  </div>
);

export default EvaluatorsPage;
