import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getMirAll, getMir, uploadMirDocuments, deleteMir, MIRResponse } from '../api/mirApi';
import { getEvaluatorsByEmail } from '../api/evaluatorApi';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';

const MIRListPage: React.FC = () => {
  const navigate = useNavigate();
  const { role, email } = useAuth();
  const [records, setRecords] = useState<MIRResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [newLoanId, setNewLoanId] = useState('');
  const [uploadFiles, setUploadFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

const fetchList = () => {
    if (role === 'evaluator') {
      getEvaluatorsByEmail(email)
        .then((records) => {
          const loanIds = [...new Set(records.map((r) => r.loan_id).filter(Boolean))];
          return Promise.allSettled(loanIds.map((id) => getMir(id)));
        })
        .then((results) => {
          if (!results) return;
          const found = (results as PromiseSettledResult<{ data: MIRResponse }>[]).filter(
            (r): r is PromiseFulfilledResult<{ data: MIRResponse }> => r.status === 'fulfilled'
          ).map((r) => r.value.data);
          setRecords(found);
        })
        .catch(() => { setError(true); })
        .finally(() => setLoading(false));
      return;
    }
    setLoading(true);
    setError(false);
    getMirAll()
      .then((res) => setRecords(res.data))
      .catch(() => {
        toast.error('Failed to load MIR list');
        setError(true);
      })
      .finally(() => setLoading(false));
  };

  const handleFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const incoming = Array.from(e.target.files ?? []);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setUploadFiles((prev) => {
      const merged = [...prev];
      for (const file of incoming) {
        if (!merged.some((f) => f.name === file.name && f.size === file.size)) {
          merged.push(file);
        }
      }
      return merged;
    });
  };

  const handleRemoveFile = (index: number) => {
    setUploadFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (!newLoanId.trim()) { toast.error('Please enter a Loan ID'); return; }
    if (uploadFiles.length === 0) { toast.error('Please select at least one file'); return; }
    setUploading(true);
    try {
      await uploadMirDocuments(newLoanId.trim(), uploadFiles);
      toast.success(`Uploaded ${uploadFiles.length} document(s) for loan ${newLoanId.trim()}`);
      setNewLoanId('');
      setUploadFiles([]);
      if (fileInputRef.current) fileInputRef.current.value = '';
      fetchList();
    } catch {
      toast.error('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteMir = async (loan_id: string) => {
    if (!window.confirm(`Delete all MIR documents for loan ${loan_id}?`)) return;
    try {
      await deleteMir(loan_id);
      setRecords((prev) => prev.filter((r) => r.loan_id !== loan_id));
      toast.success('MIR loan deleted');
    } catch { toast.error('Failed to delete MIR loan'); }
  };

  useEffect(() => {
    fetchList();
  }, []);

  return (
    <div>
      {/* Page header */}
      <div className="mb-6 border-l-4 border-usb-navy pl-4">
        <h1 className="text-2xl font-bold text-usb-navy">MIR – Document Repository</h1>
        <p className="text-sm text-gray-500 mt-1">Mortgage image records by loan</p>
      </div>

      {/* Admin: Create New Loan ID + Upload */}
      {role === 'admin' && (
        <div className="mb-6 bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-5">
          <h2 className="text-sm font-bold text-usb-navy mb-3">Create New Loan ID &amp; Upload Documents</h2>
          <div className="flex flex-col sm:flex-row gap-3 items-start">
            <input
              type="text"
              placeholder="Loan ID"
              value={newLoanId}
              onChange={(e) => setNewLoanId(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-usb-navy w-48"
            />
            <div className="flex-1">
              <div className="flex items-center gap-3 flex-wrap">
                <label className="cursor-pointer bg-usb-lightblue text-usb-navy text-sm font-semibold px-3 py-2 rounded-lg hover:bg-blue-100 transition-colors whitespace-nowrap">
                  {uploadFiles.length === 0 ? 'Choose Files' : 'Add More Files'}
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleFilesChange}
                    className="hidden"
                  />
                </label>
              </div>
              {uploadFiles.length > 0 && (
                <ul className="mt-2 space-y-1.5">
                  {uploadFiles.map((file, idx) => (
                    <li key={idx} className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <svg className="h-4 w-4 text-usb-navy shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span className="text-sm text-gray-700 truncate">{file.name}</span>
                        <span className="text-xs text-gray-400 shrink-0">({(file.size / 1024).toFixed(1)} KB)</span>
                      </div>
                      <button
                        onClick={() => handleRemoveFile(idx)}
                        disabled={uploading}
                        className="ml-3 text-red-400 hover:text-red-600 disabled:opacity-40 transition-colors shrink-0"
                        title="Remove file"
                      >
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <button
              onClick={handleUpload}
              disabled={uploading || !newLoanId.trim() || uploadFiles.length === 0}
              className="bg-usb-navy text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-blue-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap flex items-center gap-2"
            >
              {uploading && (
                <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              )}
              {uploading ? 'Uploading…' : '⬆ Upload'}
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <LoadingSpinner size="lg" message="Loading MIR records…" />
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <p className="text-red-700 font-medium mb-3">Failed to load MIR records.</p>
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
                  <th className="px-4 py-3">Total Documents</th>
                  <th className="px-4 py-3">Document Types</th>
                  <th className="px-4 py-3">Last Received</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {records.map((row) => {
                  const uniqueTypes = [...new Set(row.documents.map((d) => d.Doc_Type))].join(', ');
                  const lastReceived = row.documents.reduce<string | null>((latest, d) => {
                    if (!latest) return d.Document_Received_Time;
                    return d.Document_Received_Time > latest ? d.Document_Received_Time : latest;
                  }, null);

                  return (
                    <tr key={row.loan_id} className="hover:bg-usb-gray transition-colors">
                      <td className="px-4 py-3 font-mono text-usb-navy font-medium">
                        {row.loan_id}
                      </td>
                      <td className="px-4 py-3 text-gray-700">{row.documents.length}</td>
                      <td className="px-4 py-3 text-gray-700">{uniqueTypes || '—'}</td>
                      <td className="px-4 py-3 text-gray-700">
                        {lastReceived
                          ? new Date(lastReceived).toLocaleDateString()
                          : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button
                            onClick={() => navigate(`/Mortgage_Assistance/mir/${row.loan_id}`)}
                            className="bg-usb-navy text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-blue-900 transition-colors whitespace-nowrap"
                          >
                            Open MIR
                          </button>
                          {role === 'admin' && (
                            <button onClick={() => handleDeleteMir(row.loan_id)} className="bg-red-50 text-red-600 border border-red-200 text-xs font-semibold px-2.5 py-1.5 rounded hover:bg-red-100 transition-colors">Delete</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {records.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center text-gray-400">
                      No records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default MIRListPage;
