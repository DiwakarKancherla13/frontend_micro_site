import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getBpmDetail, updateBpm, BPMResponse } from '../api/bpmApi';
import { createLms, updateLms } from '../api/lmsApi';
import { getMirDocumentViewUrl } from '../api/mirApi';
import { getMaaExtraction } from '../api/documentDataExtractionApi';
import { getLmCase, LMCaseResponse } from '../api/lmCaseApi';
import LoadingSpinner from '../components/LoadingSpinner';

const BPMDetailPage: React.FC = () => {
  const { loan_id } = useParams<{ loan_id: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const [bpm, setBpm] = useState<BPMResponse | null>(
    (location.state as BPMResponse) ?? null
  );
  const [loading, setLoading] = useState(!bpm);
  const [noteText, setNoteText] = useState('');
  const [creatingLms, setCreatingLms] = useState(false);
  const [lmsCreated, setLmsCreated] = useState(false);
  const [endingCase, setEndingCase] = useState(false);
  const [caseEnded, setCaseEnded] = useState(false);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [extraction, setExtraction] = useState<Record<string, any> | null>(null);
  const [lmCase, setLmCase] = useState<LMCaseResponse | null>(null);

  // Per-section doc viewer state
  const [sectionDocIds, setSectionDocIds] = useState<Record<string, string>>({});
  const [docBlobCache, setDocBlobCache] = useState<Record<string, string>>({});
  const [docLoadingState, setDocLoadingState] = useState<Record<string, boolean>>({});

  const selectDocForSection = async (sectionKey: string, docId: string) => {
    setSectionDocIds(prev => ({ ...prev, [sectionKey]: docId }));
    if (docBlobCache[docId]) return;
    setDocLoadingState(prev => ({ ...prev, [docId]: true }));
    try {
      const resp = await axios.get(getMirDocumentViewUrl(docId), { responseType: 'blob' });
      const blob = resp.data as Blob;
      const ct = (resp.headers['content-type'] as string) || 'application/pdf';
      setDocBlobCache(prev => ({ ...prev, [docId]: URL.createObjectURL(new Blob([blob], { type: ct })) }));
    } catch {
      toast.error('Failed to load document');
    } finally {
      setDocLoadingState(prev => ({ ...prev, [docId]: false }));
    }
  };

  const handleDocPreview = async (docId: string) => {
    try {
      const response = await axios.get(getMirDocumentViewUrl(docId), { responseType: 'blob' });
      const blob = response.data as Blob;
      const contentType = (response.headers['content-type'] as string) || blob.type || 'application/octet-stream';
      const inlineBlob = new Blob([blob], { type: contentType });
      const url = URL.createObjectURL(inlineBlob);
      const win = window.open(url, '_blank');
      if (win) {
        win.addEventListener('load', () => URL.revokeObjectURL(url), { once: true });
      } else {
        setTimeout(() => URL.revokeObjectURL(url), 60_000);
      }
    } catch {
      toast.error('Failed to load document preview');
    }
  };

  useEffect(() => {
    if (!bpm && loan_id) {
      setLoading(true);
      getBpmDetail(loan_id)
        .then((res) => setBpm(res.data))
        .catch(() => toast.error('Failed to load loan details'))
        .finally(() => setLoading(false));
    }
  }, [loan_id, bpm]);

  // Fetch document extraction data
  useEffect(() => {
    if (!loan_id) return;
    getMaaExtraction(loan_id)
      .then((res) => setExtraction(res.data.extraction ?? null))
      .catch(() => { /* no extraction yet */ });
  }, [loan_id]);

  // Fetch LM Case eligibility result
  useEffect(() => {
    if (!loan_id) return;
    getLmCase(loan_id)
      .then((res) => setLmCase(res.data))
      .catch(() => { /* no LM case yet */ });
  }, [loan_id]);

  // Auto-match each extraction section to its best-matching document and pre-load
  useEffect(() => {
    if (!bpm?.multi_data?.documents || !extraction) return;
    const docs = (bpm.multi_data.documents ?? []).filter(d => d.Doc_Id);
    if (!docs.length) return;
    const patterns: Record<string, RegExp> = {
      Application_Form: /maa|application|rma/i,
      PAYSTUBS: /pay.?stub|paycheck/i,
      BANK_STATEMENT: /bank|statement/i,
      CREDIT_REPORT: /credit/i,
      LETTER_OF_EXPLANATION: /letter|loe|explanation/i,
    };
    const newIds: Record<string, string> = {};
    (['Application_Form', 'PAYSTUBS', 'BANK_STATEMENT', 'CREDIT_REPORT', 'LETTER_OF_EXPLANATION'] as const).forEach((key) => {
      const hasData = key === 'PAYSTUBS' ? extraction.PAYSTUBS?.length > 0 : !!extraction[key];
      if (!hasData) return;
      const matched = docs.find(d => patterns[key].test(d.Doc_Type ?? ''));
      newIds[key] = (matched ?? docs[0]).Doc_Id!;
    });
    setSectionDocIds(newIds);
    const uniqueIds = [...new Set(Object.values(newIds))];
    uniqueIds.forEach(async (docId) => {
      setDocLoadingState(prev => ({ ...prev, [docId]: true }));
      try {
        const resp = await axios.get(getMirDocumentViewUrl(docId), { responseType: 'blob' });
        const blob = resp.data as Blob;
        const ct = (resp.headers['content-type'] as string) || 'application/pdf';
        setDocBlobCache(prev => ({ ...prev, [docId]: URL.createObjectURL(new Blob([blob], { type: ct })) }));
      } catch { /* silent */ } finally {
        setDocLoadingState(prev => ({ ...prev, [docId]: false }));
      }
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bpm, extraction]);

  const handleEndCase = async () => {
    if (!loan_id || !noteText.trim()) return;
    setEndingCase(true);
    try {
      await updateBpm(loan_id, { lms_case_review: noteText.trim() });
      try {
        await createLms({ loan_id, case_id: bpm?.case_id });
      } catch { /* already exists — proceed */ }
      await updateLms(loan_id, { decision: { verdict: 'ENDED', verdict_reason: noteText.trim() } });
      setCaseEnded(true);
      toast.success('Case ended successfully');
      setNoteText('');
      const res = await getBpmDetail(loan_id);
      setBpm(res.data);
    } catch {
      toast.error('Failed to end case');
    } finally {
      setEndingCase(false);
    }
  };

  const handleCreateLmsCase = async () => {
    if (!loan_id) return;
    setCreatingLms(true);
    try {
      // Step 1: Create the LMS case (ignore "already exists" — treat as success)
      try {
        await createLms({ loan_id, case_id: bpm?.case_id });
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        if (!msg.toLowerCase().includes('already exists')) throw err;
        // LMS case already exists — proceed to update BPM flags
      }
      // Step 2: Update BPM record in DB – set flag and creation date (backend sets timestamp)
      await updateBpm(loan_id, {
        lms_case_flag: true,
        lms_case_creation_date: new Date().toISOString(),
      });
      // Step 3: Re-fetch BPM from backend to get the authoritative stored values
      const refreshed = await getBpmDetail(loan_id);
      setBpm(refreshed.data);
      toast.success('LMS Case created successfully!');
      setLmsCreated(true);
      navigate(`/Mortgage_Assistance/lms/${loan_id}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to create LMS case';
      toast.error(msg);
      console.error('createLms error:', err);
    } finally {
      setCreatingLms(false);
    }
  };

  const pkgStatusBadge = (status?: number) => {
    if (status === undefined || status === null) return '—';
    const color =
      status === 1
        ? 'bg-green-100 text-green-800'
        : status === 2
        ? 'bg-amber-100 text-amber-800'
        : 'bg-gray-100 text-gray-700';
    return (
      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${color}`}>
        {status}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <LoadingSpinner size="lg" message="Loading case details…" />
      </div>
    );
  }

  if (!bpm) {
    return <p className="text-center text-gray-500 py-20">Loan not found.</p>;
  }

  const lmsCaseAlreadyCreated = lmsCreated || !!bpm.lms_case_flag;

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center gap-3">
        <button
          onClick={() => navigate('/Mortgage_Assistance/bpm')}
          className="text-usb-navy hover:text-blue-900 text-sm font-medium"
        >
          ← Back to BPM
        </button>
        <span className="text-gray-300">|</span>
        <div className="border-l-4 border-usb-navy pl-3">
          <h1 className="text-2xl font-bold text-usb-navy">Case Detail</h1>
          <p className="text-sm text-gray-500">Loan ID: {bpm.loan_id}</p>
        </div>
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Left – Case Info */}
        <div className="bg-white rounded-xl shadow-sm border border-[#E2E8F0] p-5">
          <h2 className="text-base font-semibold text-usb-navy mb-4">Case Information</h2>
          <dl className="space-y-2 text-sm">
            <Row label="Loan ID" value={<span className="font-mono">{bpm.loan_id}</span>} />
            <Row label="Case ID" value={bpm.case_id} />
            <Row label="Workflow" value={bpm.workflow} />
            <Row label="Group Type" value={bpm.group_type} />
            <Row label="Doc Type" value={bpm.doc_type} />
            <Row label="Status" value={bpm.status} />
            <Row label="Assigned Evaluator" value={bpm.assigned_user_name} />
            <Row label="Evaluator ID" value={bpm.assigned_user_id?.toString()} />
            <Row
              label="Workflow Open Date"
              value={
                bpm.workflow_open_date
                  ? new Date(bpm.workflow_open_date).toLocaleDateString()
                  : undefined
              }
            />
            <Row
              label="SLA Date"
              value={
                bpm.workflow_sla_date
                  ? new Date(bpm.workflow_sla_date).toLocaleDateString()
                  : undefined
              }
            />
            <Row label="Package Status" value={pkgStatusBadge(bpm.package_status)} />
            <Row label="Doc Source" value={bpm.doc_source} />
          </dl>
        </div>

        {/* Right – Documents */}
        <div className="bg-white rounded-xl shadow-sm border border-[#E2E8F0] p-5">
          <h2 className="text-base font-semibold text-usb-navy mb-4">Documents</h2>
          {bpm.multi_data?.documents && bpm.multi_data.documents.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-usb-lightblue text-usb-navy font-semibold text-left">
                    <th className="px-3 py-2">Doc ID</th>
                    <th className="px-3 py-2">Doc Type</th>
                    <th className="px-3 py-2">Pages</th>
                    <th className="px-3 py-2">Received</th>
                    <th className="px-3 py-2">View</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {bpm.multi_data.documents.map((doc, i) => (
                    <tr key={i} className="hover:bg-usb-gray">
                      <td className="px-3 py-2 font-mono text-xs">{doc.Doc_Id ?? '—'}</td>
                      <td className="px-3 py-2">{doc.Doc_Type ?? '—'}</td>
                      <td className="px-3 py-2">{doc.Page_Count ?? '—'}</td>
                      <td className="px-3 py-2">
                        {doc.Document_Received_Time
                          ? new Date(doc.Document_Received_Time).toLocaleDateString()
                          : '—'}
                      </td>
                      <td className="px-3 py-2">
                        <button
                          onClick={() => handleDocPreview(doc.Doc_Id!)}
                          disabled={!doc.Doc_Id}
                          title="View document"
                          className="text-usb-navy hover:text-blue-900 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-gray-400">No documents available.</p>
          )}
        </div>
      </div>

      {/* Action Panel */}
      <div className="space-y-5">
        {/* Case Notes */}
        <div className="bg-white rounded-xl shadow-sm border border-[#E2E8F0] p-5">
          <h2 className="text-base font-semibold text-usb-navy mb-3">
            Case Notes
          </h2>
          <textarea
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            rows={3}
            placeholder="Enter note for borrower…"
            className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-usb-navy resize-none"
          />
        </div>

        {/* AI Decision Banner */}
        {lmCase && lmCase.result && (
          <div className={`rounded-xl shadow-sm border p-5 ${
            lmCase.decision === 'CREATE_LM_CASE'
              ? 'bg-green-50 border-green-200'
              : 'bg-red-50 border-red-200'
          }`}>
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className={`px-4 py-1.5 rounded-full text-sm font-bold uppercase tracking-wide ${
                    lmCase.decision === 'CREATE_LM_CASE'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {lmCase.decision === 'CREATE_LM_CASE' ? 'Create LM Case' : 'End Case'}
                  </span>
                </div>
                <p className="text-sm text-gray-700">{lmCase.result.overall_reason}</p>
              </div>
              <div className="shrink-0 pt-1 flex flex-col gap-2">
                {lmsCaseAlreadyCreated ? (
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-green-800">✅ LMS Case Created</span>
                    <button
                      onClick={() => navigate(`/Mortgage_Assistance/lms/${loan_id}`)}
                      className="bg-green-700 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-green-800 transition-colors"
                    >
                      → View LMS
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={handleCreateLmsCase}
                    disabled={creatingLms}
                    className="bg-usb-navy text-white text-sm font-semibold px-5 py-2 rounded-lg hover:bg-blue-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {creatingLms ? 'Creating…' : 'Create LM Case'}
                  </button>
                )}
                {caseEnded ? (
                  <span className="bg-red-100 text-red-700 text-sm font-semibold px-5 py-2 rounded-lg text-center">✖ Case Ended</span>
                ) : (
                  <button
                    onClick={handleEndCase}
                    disabled={endingCase || !noteText.trim()}
                    title={!noteText.trim() ? 'A note is required to end the case' : ''}
                    className="bg-red-600 text-white text-sm font-semibold px-5 py-2 rounded-lg hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    {endingCase ? 'Ending…' : 'End Case'}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* LM Case Eligibility Checks */}
        {lmCase && lmCase.result && (
          <div className="bg-white rounded-xl shadow-sm border border-[#E2E8F0] p-5">
            <h2 className="text-base font-semibold text-usb-navy mb-4">LM Case Eligibility Checks</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-usb-lightblue text-usb-navy font-semibold text-left">
                    <th className="px-3 py-2 w-8">#</th>
                    <th className="px-3 py-2">Check</th>
                    <th className="px-3 py-2 w-24">Status</th>
                    <th className="px-3 py-2">Reason</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {lmCase.result.eligibility_checks.map((chk) => (
                    <tr key={chk.check_number} className="hover:bg-usb-gray align-top">
                      <td className="px-3 py-2 text-gray-500 font-mono text-xs">{chk.check_number}</td>
                      <td className="px-3 py-2 font-medium text-gray-800">{chk.check_name}</td>
                      <td className="px-3 py-2">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${
                          chk.check_status === 'PASSED' ? 'bg-green-100 text-green-800'
                          : chk.check_status === 'FAILED' ? 'bg-red-100 text-red-800'
                          : 'bg-gray-100 text-gray-600'
                        }`}>
                          {chk.check_status}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-gray-600 text-xs leading-relaxed">{chk.check_reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Document Data Extraction — per-section side-by-side compare */}
        {extraction && (
          <div className="bg-white rounded-xl shadow-sm border border-[#E2E8F0] p-5">
            <h2 className="text-base font-semibold text-usb-navy mb-4">Document Data Extraction</h2>
            <div className="space-y-5">

              {/* Application Form */}
              {extraction.Application_Form && (
                <SplitSection
                  title="Application Form (MAA)"
                  sectionKey="Application_Form"
                  allDocs={bpm.multi_data?.documents ?? []}
                  selectedDocId={sectionDocIds['Application_Form']}
                  blobUrl={sectionDocIds['Application_Form'] ? docBlobCache[sectionDocIds['Application_Form']] : undefined}
                  loading={!!(sectionDocIds['Application_Form'] && docLoadingState[sectionDocIds['Application_Form']])}
                  onSelect={(docId) => selectDocForSection('Application_Form', docId)}
                >
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-8 gap-y-1.5 text-xs">
                    <KV k="Borrower Name" v={extraction.Application_Form.borrower_name} />
                    <KV k="Co-Borrower Name" v={extraction.Application_Form.coborrower_name} />
                    <KV k="Borrower SSN Last 4" v={extraction.Application_Form.borrower_ssn_last4} />
                    <KV k="Co-Borrower SSN Last 4" v={extraction.Application_Form.coborrower_ssn_last4} />
                    <KV k="Property Address" v={extraction.Application_Form.property_address} />
                    <KV k="Mailing Address" v={extraction.Application_Form.mailing_address} />
                    <KV k="Desired Workflow" v={extraction.Application_Form.desired_workflow} />
                    <KV k="Occupancy Status" v={extraction.Application_Form.occupancy_status} />
                    <KV k="HOA Indicated" v={String(extraction.Application_Form.hoa_indicated ?? '—')} />
                    <KV k="Hardship Reason" v={extraction.Application_Form.hardship_reason} />
                    <KV k="Hardship Start Date" v={extraction.Application_Form.hardship_start_date} />
                    <KV k="Other Income Amount" v={extraction.Application_Form.other_income_amount} />
                    <KV k="Borrower Signature" v={String(extraction.Application_Form.borrower_signature ?? '—')} />
                    <KV k="Borrower Sig Date" v={extraction.Application_Form.borrower_signature_date} />
                    <KV k="Co-Borrower Signature" v={String(extraction.Application_Form.coborrower_signature ?? '—')} />
                    <KV k="Co-Borrower Sig Date" v={extraction.Application_Form.coborrower_signature_date} />
                  </div>
                  {extraction.Application_Form.income_sources?.length > 0 && (
                    <div className="mt-3">
                      <p className="text-xs font-semibold text-gray-500 mb-1.5">Income Sources</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                        {extraction.Application_Form.income_sources.map((src: any, i: number) => (
                          <div key={i} className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs">
                            <p className="font-medium text-gray-800">{src.type ?? '—'}</p>
                            <p className="text-gray-500 mt-0.5">${src.gross_monthly_amount ?? 0} / mo</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </SplitSection>
              )}

              {/* PAYSTUBS */}
              {extraction.PAYSTUBS?.length > 0 && (
                <SplitSection
                  title={`Paystubs (${extraction.PAYSTUBS.length})`}
                  sectionKey="PAYSTUBS"
                  allDocs={bpm.multi_data?.documents ?? []}
                  selectedDocId={sectionDocIds['PAYSTUBS']}
                  blobUrl={sectionDocIds['PAYSTUBS'] ? docBlobCache[sectionDocIds['PAYSTUBS']] : undefined}
                  loading={!!(sectionDocIds['PAYSTUBS'] && docLoadingState[sectionDocIds['PAYSTUBS']])}
                  onSelect={(docId) => selectDocForSection('PAYSTUBS', docId)}
                >
                  <div className="space-y-3">
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {extraction.PAYSTUBS.map((p: any, i: number) => (
                      <div key={i} className="bg-white border border-gray-200 rounded-lg p-3">
                        <p className="text-xs font-semibold text-usb-navy mb-2">Paystub {i + 1}</p>
                        <div className="grid grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-1.5 text-xs">
                          <KV k="Employee" v={p.employee_name} />
                          <KV k="Employer" v={p.employer_name} />
                          <KV k="Pay Date" v={p.pay_date} />
                          <KV k="Pay Period" v={`${p.pay_period_start} – ${p.pay_period_end}`} />
                          <KV k="Pay Frequency" v={p.pay_frequency} />
                          <KV k="Annual Salary" v={p.annual_salary ? `$${p.annual_salary}` : undefined} />
                          <KV k="Gross Current" v={p.gross_current_period ? `$${p.gross_current_period}` : undefined} />
                          <KV k="Gross YTD" v={p.gross_ytd ? `$${p.gross_ytd}` : undefined} />
                          <KV k="Net Pay" v={p.net_pay ? `$${p.net_pay}` : undefined} />
                          <KV k="YTD Periods" v={p.ytd_periods_paid} />
                          <KV k="Handwritten" v={String(p.is_handwritten ?? '—')} />
                          <KV k="Variable Pay" v={String(p.has_variable_pay ?? '—')} />
                        </div>
                      </div>
                    ))}
                  </div>
                </SplitSection>
              )}

              {/* BANK STATEMENT */}
              {extraction.BANK_STATEMENT && (
                <SplitSection
                  title="Bank Statement"
                  sectionKey="BANK_STATEMENT"
                  allDocs={bpm.multi_data?.documents ?? []}
                  selectedDocId={sectionDocIds['BANK_STATEMENT']}
                  blobUrl={sectionDocIds['BANK_STATEMENT'] ? docBlobCache[sectionDocIds['BANK_STATEMENT']] : undefined}
                  loading={!!(sectionDocIds['BANK_STATEMENT'] && docLoadingState[sectionDocIds['BANK_STATEMENT']])}
                  onSelect={(docId) => selectDocForSection('BANK_STATEMENT', docId)}
                >
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-8 gap-y-1.5 text-xs mb-3">
                    <KV k="Institution" v={extraction.BANK_STATEMENT.institution_name} />
                    <KV k="Account Holder" v={extraction.BANK_STATEMENT.account_holder_name} />
                    <KV k="Co-Borrower on Account" v={extraction.BANK_STATEMENT.coborrower_on_account} />
                    <KV k="Account Last 4" v={extraction.BANK_STATEMENT.account_last4} />
                    <KV k="Statement Period" v={`${extraction.BANK_STATEMENT.statement_start_date} – ${extraction.BANK_STATEMENT.statement_end_date}`} />
                    <KV k="Opening Balance" v={extraction.BANK_STATEMENT.opening_balance != null ? `$${extraction.BANK_STATEMENT.opening_balance}` : undefined} />
                    <KV k="Closing Balance" v={extraction.BANK_STATEMENT.closing_balance != null ? `$${extraction.BANK_STATEMENT.closing_balance}` : undefined} />
                  </div>
                  {extraction.BANK_STATEMENT.all_deposits?.length > 0 && (
                    <>
                      <p className="text-xs font-semibold text-gray-500 mb-1.5">Deposits ({extraction.BANK_STATEMENT.all_deposits.length})</p>
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs">
                          <thead>
                            <tr className="bg-usb-lightblue text-usb-navy font-semibold text-left">
                              <th className="px-2 py-1.5">Date</th>
                              <th className="px-2 py-1.5">Description</th>
                              <th className="px-2 py-1.5">Balance</th>
                              <th className="px-2 py-1.5">Ref #</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                            {extraction.BANK_STATEMENT.all_deposits.map((d: any, i: number) => (
                              <tr key={i} className="hover:bg-usb-gray">
                                <td className="px-2 py-1.5">{d.date ?? '—'}</td>
                                <td className="px-2 py-1.5">{d.description ?? '—'}</td>
                                <td className="px-2 py-1.5">${d.balance ?? '—'}</td>
                                <td className="px-2 py-1.5 font-mono">{d.reference_number ?? '—'}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </>
                  )}
                </SplitSection>
              )}

              {/* CREDIT REPORT */}
              {extraction.CREDIT_REPORT && (
                <SplitSection
                  title="Credit Report"
                  sectionKey="CREDIT_REPORT"
                  allDocs={bpm.multi_data?.documents ?? []}
                  selectedDocId={sectionDocIds['CREDIT_REPORT']}
                  blobUrl={sectionDocIds['CREDIT_REPORT'] ? docBlobCache[sectionDocIds['CREDIT_REPORT']] : undefined}
                  loading={!!(sectionDocIds['CREDIT_REPORT'] && docLoadingState[sectionDocIds['CREDIT_REPORT']])}
                  onSelect={(docId) => selectDocForSection('CREDIT_REPORT', docId)}
                >
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-8 gap-y-1.5 text-xs">
                    <KV k="Borrower" v={extraction.CREDIT_REPORT.borrower_name} />
                    <KV k="Co-Borrower" v={extraction.CREDIT_REPORT.coborrower_name} />
                    <KV k="Borrower SSN Last 4" v={extraction.CREDIT_REPORT.borrower_ssn_last4} />
                    <KV k="Co-Borrower SSN Last 4" v={extraction.CREDIT_REPORT.coborrower_ssn_last4} />
                    <KV k="Rep. Credit Score" v={extraction.CREDIT_REPORT.representative_credit_score} />
                    <KV k="Equifax" v={extraction.CREDIT_REPORT.credit_score_equifax} />
                    <KV k="Experian" v={extraction.CREDIT_REPORT.credit_score_experian} />
                    <KV k="TransUnion" v={extraction.CREDIT_REPORT.credit_score_transunion} />
                    <KV k="Mortgage Balance" v={extraction.CREDIT_REPORT.mortgage_balance != null ? `$${extraction.CREDIT_REPORT.mortgage_balance}` : undefined} />
                    <KV k="Monthly Mortgage Pmt" v={extraction.CREDIT_REPORT.monthly_mortgage_payment != null ? `$${extraction.CREDIT_REPORT.monthly_mortgage_payment}` : undefined} />
                    <KV k="Total Balance" v={extraction.CREDIT_REPORT.total_balance != null ? `$${extraction.CREDIT_REPORT.total_balance}` : undefined} />
                    <KV k="Monthly Obligations" v={extraction.CREDIT_REPORT.monthly_obligations != null ? `$${extraction.CREDIT_REPORT.monthly_obligations}` : undefined} />
                    <KV k="Mortgage Status" v={extraction.CREDIT_REPORT.mortgage_status} />
                    <KV k="Late Payments" v={extraction.CREDIT_REPORT.late_payments} />
                    <KV k="Derogatory Marks" v={extraction.CREDIT_REPORT.derogatory_marks} />
                    <KV k="Collections" v={extraction.CREDIT_REPORT.collections} />
                    <KV k="Open Accounts" v={extraction.CREDIT_REPORT.open_accounts} />
                    <KV k="Total Accounts" v={extraction.CREDIT_REPORT.total_accounts} />
                    <KV k="Hard Inquiries" v={extraction.CREDIT_REPORT.recent_hard_inquiries} />
                    <KV k="Hardship Reason" v={extraction.CREDIT_REPORT.hardship_reason} />
                  </div>
                </SplitSection>
              )}

              {/* LETTER OF EXPLANATION */}
              {extraction.LETTER_OF_EXPLANATION && (
                <SplitSection
                  title="Letter of Explanation"
                  sectionKey="LETTER_OF_EXPLANATION"
                  allDocs={bpm.multi_data?.documents ?? []}
                  selectedDocId={sectionDocIds['LETTER_OF_EXPLANATION']}
                  blobUrl={sectionDocIds['LETTER_OF_EXPLANATION'] ? docBlobCache[sectionDocIds['LETTER_OF_EXPLANATION']] : undefined}
                  loading={!!(sectionDocIds['LETTER_OF_EXPLANATION'] && docLoadingState[sectionDocIds['LETTER_OF_EXPLANATION']])}
                  onSelect={(docId) => selectDocForSection('LETTER_OF_EXPLANATION', docId)}
                >
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-8 gap-y-1.5 text-xs">
                    <KV k="Borrower" v={extraction.LETTER_OF_EXPLANATION.borrower_name} />
                    <KV k="Co-Borrower" v={extraction.LETTER_OF_EXPLANATION.coborrower_name} />
                    <KV k="Purpose" v={extraction.LETTER_OF_EXPLANATION.purpose} />
                    <KV k="LOE Sufficient" v={extraction.LETTER_OF_EXPLANATION.loe_sufficient} />
                    <KV k="Income Type" v={extraction.LETTER_OF_EXPLANATION.income_type_explained} />
                    <KV k="Monthly Amount" v={extraction.LETTER_OF_EXPLANATION.monthly_amount_explained != null ? `$${extraction.LETTER_OF_EXPLANATION.monthly_amount_explained}` : undefined} />
                    <KV k="Duration" v={extraction.LETTER_OF_EXPLANATION.duration_of_income} />
                  </div>
                  {extraction.LETTER_OF_EXPLANATION.deposit_references?.length > 0 && (
                    <div className="mt-2">
                      <p className="text-xs font-semibold text-gray-500 mb-1">Deposit References</p>
                      <div className="flex flex-wrap gap-1.5">
                        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                        {extraction.LETTER_OF_EXPLANATION.deposit_references.map((r: any, i: number) => (
                          <span key={i} className="font-mono text-xs bg-gray-100 border border-gray-200 rounded px-2 py-0.5">{r.reference ?? '—'}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </SplitSection>
              )}

            </div>
          </div>
        )}

        
      </div>
    </div>
  );
};

// Small helper component for label/value rows
const Row: React.FC<{ label: string; value?: React.ReactNode }> = ({ label, value }) => (
  <div className="flex gap-2">
    <dt className="w-40 shrink-0 text-gray-500">{label}</dt>
    <dd className="text-gray-800 font-medium">{value ?? <span className="text-gray-400">—</span>}</dd>
  </div>
);

// SplitSection: left = scrollable extracted data, right = inline doc viewer
const SplitSection: React.FC<{
  title: string;
  sectionKey: string;
  allDocs: { Doc_Id?: string; Doc_Type?: string }[];
  selectedDocId: string | undefined;
  blobUrl: string | undefined;
  loading: boolean;
  onSelect: (docId: string) => void;
  children: React.ReactNode;
}> = ({ title, allDocs, selectedDocId, blobUrl, loading, children }) => {
  const validDocs = allDocs.filter(d => d.Doc_Id);
  return (
    <div className="rounded-xl border border-gray-200 overflow-hidden shadow-sm">
      {/* Section header */}
      <div className="px-4 py-2.5 bg-usb-lightblue border-b border-gray-200">
        <h3 className="text-xs font-bold text-usb-navy uppercase tracking-wider">
          {validDocs.find(d => d.Doc_Id === selectedDocId)?.Doc_Type ?? title}
        </h3>
      </div>
      {/* Split body */}
      <div className="flex divide-x divide-gray-200">
        {/* Left: extracted fields — scrollable */}
        <div className="flex-1 min-w-0 p-4 overflow-y-auto bg-gray-50/50" style={{ maxHeight: 480 }}>
          {children}
        </div>
        {/* Right: inline doc viewer */}
        <div className="shrink-0 flex flex-col bg-white" style={{ width: '44%', minWidth: 260, height: 480 }}>
          {/* viewer area */}
          <div className="flex-1 relative min-h-0">
            {loading && (
              <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10">
                <LoadingSpinner size="sm" message="Loading…" />
              </div>
            )}
            {blobUrl && !loading && (
              <iframe src={blobUrl} className="w-full h-full border-0" title={`${title} document`} />
            )}
            {!blobUrl && !loading && (
              <div className="flex flex-col items-center justify-center h-full gap-2 text-gray-400 p-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p className="text-xs text-center text-gray-400">No document available</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const KV: React.FC<{ k: string; v: unknown }> = ({ k, v }) => (
  <div className="flex gap-2 items-start">
    <span className="w-40 shrink-0 text-gray-500">{k}</span>
    <span className="font-medium text-gray-800">{v != null && v !== '' ? String(v) : <span className="text-gray-400">—</span>}</span>
  </div>
);

export default BPMDetailPage;
