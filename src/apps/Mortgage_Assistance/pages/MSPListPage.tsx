import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getMspList, getMsp, createMsp, updateMsp, deleteMsp, MSPResponse } from '../api/mspApi';
import { getEvaluatorsByEmail } from '../api/evaluatorApi';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';

const MSPListPage: React.FC = () => {
  const navigate = useNavigate();
  const { role, email } = useAuth();
  const [records, setRecords] = useState<MSPResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [mspModal, setMspModal] = useState<'create' | 'edit' | null>(null);
  const [editMsp, setEditMsp] = useState<MSPResponse | null>(null);
  const [mspForm, setMspForm] = useState({
    loan_id: '', borrower_name: '', coborrower_name: '',
    dlq1_upb_balance: '', dlq1_property_address: '', dlq1_mailing_address: '',
    dlq1_number_of_borrowers: '', dlq1_investor_type: '', dlq1_investor_subtype: '',
    dlq1_loan_type: '', dlq1_due_date: '', dlq1_months_delinquent: '', dlq1_property_state: '',
    lmt1_loan_type_status: '', lmt1_status_description: '', lmt1_mod_status: '',
    lmt3_l92_date: '', lmt3_review_start_date: '', lmt3_review_date_minus_90: '', lmt3_review_date_minus_10: '',
    nots_latest_note_date: '', nots_notes: '',
    haz1_policy_number: '', haz1_carrier: '', haz1_policy_expiry_date: '', haz1_policy_current: '',
    ana1_escrow_payment_amount: '', ana1_tax_bill_on_file: '', ana1_tax_bill_date: '', ana1_escrow_current: '',
    hoa_exists: '', hoa_monthly_amount: '', hoa_association_name: '',
  });
  const [savingMsp, setSavingMsp] = useState(false);

const fetchList = () => {
    if (role === 'evaluator') {
      getEvaluatorsByEmail(email)
        .then((records) => {
          const loanIds = [...new Set(records.map((r) => r.loan_id).filter(Boolean))];
          return Promise.allSettled(loanIds.map((id) => getMsp(id)));
        })
        .then((results) => {
          if (!results) return;
          const found = (results as PromiseSettledResult<{ data: MSPResponse }>[]).filter(
            (r): r is PromiseFulfilledResult<{ data: MSPResponse }> => r.status === 'fulfilled'
          ).map((r) => r.value.data);
          setRecords(found);
        })
        .catch(() => { setError(true); })
        .finally(() => setLoading(false));
      return;
    }
    setLoading(true);
    setError(false);
    getMspList()
      .then((res) => setRecords(res.data))
      .catch(() => {
        toast.error('Failed to load MSP list');
        setError(true);
      })
      .finally(() => setLoading(false));
  };

  const EMPTY_MSP = {
    loan_id: '', borrower_name: '', coborrower_name: '',
    dlq1_upb_balance: '', dlq1_property_address: '', dlq1_mailing_address: '',
    dlq1_number_of_borrowers: '', dlq1_investor_type: '', dlq1_investor_subtype: '',
    dlq1_loan_type: '', dlq1_due_date: '', dlq1_months_delinquent: '', dlq1_property_state: '',
    lmt1_loan_type_status: '', lmt1_status_description: '', lmt1_mod_status: '',
    lmt3_l92_date: '', lmt3_review_start_date: '', lmt3_review_date_minus_90: '', lmt3_review_date_minus_10: '',
    nots_latest_note_date: '', nots_notes: '',
    haz1_policy_number: '', haz1_carrier: '', haz1_policy_expiry_date: '', haz1_policy_current: '',
    ana1_escrow_payment_amount: '', ana1_tax_bill_on_file: '', ana1_tax_bill_date: '', ana1_escrow_current: '',
    hoa_exists: '', hoa_monthly_amount: '', hoa_association_name: '',
  };

  const openCreateMsp = () => {
    setMspForm({ ...EMPTY_MSP });
    setEditMsp(null);
    setMspModal('create');
  };
  const openEditMsp = (r: MSPResponse) => {
    const dlq = r.screens?.DLQ1;
    const lmt1 = r.screens?.LMT1;
    const lmt3 = r.screens?.LMT3;
    const nots = r.screens?.NOTS;
    const haz1 = r.screens?.HAZ1;
    const ana1 = r.screens?.ANA1;
    setMspForm({
      loan_id: r.loan_id,
      borrower_name: r.borrower_name ?? '',
      coborrower_name: r.coborrower_name ?? '',
      dlq1_upb_balance: dlq?.upb_balance != null ? String(dlq.upb_balance) : '',
      dlq1_property_address: dlq?.property_address ?? '',
      dlq1_mailing_address: dlq?.mailing_address ?? '',
      dlq1_number_of_borrowers: dlq?.number_of_borrowers != null ? String(dlq.number_of_borrowers) : '',
      dlq1_investor_type: dlq?.investor_type ?? '',
      dlq1_investor_subtype: dlq?.investor_subtype ?? '',
      dlq1_loan_type: dlq?.loan_type ?? '',
      dlq1_due_date: dlq?.due_date ?? '',
      dlq1_months_delinquent: dlq?.months_delinquent != null ? String(dlq.months_delinquent) : '',
      dlq1_property_state: dlq?.property_state ?? '',
      lmt1_loan_type_status: lmt1?.loan_type_status ?? '',
      lmt1_status_description: lmt1?.status_description ?? '',
      lmt1_mod_status: lmt1?.mod_status ?? '',
      lmt3_l92_date: lmt3?.l92_date ?? '',
      lmt3_review_start_date: lmt3?.review_start_date ?? '',
      lmt3_review_date_minus_90: lmt3?.review_date_minus_90 ?? '',
      lmt3_review_date_minus_10: lmt3?.review_date_minus_10 ?? '',
      nots_latest_note_date: nots?.latest_note_date ?? '',
      nots_notes: nots?.notes?.join('\n') ?? '',
      haz1_policy_number: haz1?.policy_number ?? '',
      haz1_carrier: haz1?.carrier ?? '',
      haz1_policy_expiry_date: haz1?.policy_expiry_date ?? '',
      haz1_policy_current: haz1?.policy_current != null ? String(haz1.policy_current) : '',
      ana1_escrow_payment_amount: ana1?.escrow_payment_amount != null ? String(ana1.escrow_payment_amount) : '',
      ana1_tax_bill_on_file: ana1?.tax_bill_on_file != null ? String(ana1.tax_bill_on_file) : '',
      ana1_tax_bill_date: ana1?.tax_bill_date ?? '',
      ana1_escrow_current: ana1?.escrow_current != null ? String(ana1.escrow_current) : '',
      hoa_exists: r.hoa?.hoa_exists != null ? String(r.hoa.hoa_exists) : '',
      hoa_monthly_amount: r.hoa?.monthly_amount != null ? String(r.hoa.monthly_amount) : '',
      hoa_association_name: r.hoa?.association_name ?? '',
    });
    setEditMsp(r);
    setMspModal('edit');
  };
  const handleSaveMsp = async () => {
    setSavingMsp(true);
    try {
      const f = mspForm;
      const payload: Partial<MSPResponse> = { loan_id: f.loan_id };
      if (f.borrower_name) payload.borrower_name = f.borrower_name;
      if (f.coborrower_name) payload.coborrower_name = f.coborrower_name;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const dlq1: any = {};
      if (f.dlq1_upb_balance) dlq1.upb_balance = f.dlq1_upb_balance;
      if (f.dlq1_property_address) dlq1.property_address = f.dlq1_property_address;
      if (f.dlq1_mailing_address) dlq1.mailing_address = f.dlq1_mailing_address;
      if (f.dlq1_number_of_borrowers) dlq1.number_of_borrowers = f.dlq1_number_of_borrowers;
      if (f.dlq1_investor_type) dlq1.investor_type = f.dlq1_investor_type;
      if (f.dlq1_investor_subtype) dlq1.investor_subtype = f.dlq1_investor_subtype;
      if (f.dlq1_loan_type) dlq1.loan_type = f.dlq1_loan_type;
      if (f.dlq1_due_date) dlq1.due_date = f.dlq1_due_date;
      if (f.dlq1_months_delinquent) dlq1.months_delinquent = f.dlq1_months_delinquent;
      if (f.dlq1_property_state) dlq1.property_state = f.dlq1_property_state;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const lmt1: any = {};
      if (f.lmt1_loan_type_status) lmt1.loan_type_status = f.lmt1_loan_type_status;
      if (f.lmt1_status_description) lmt1.status_description = f.lmt1_status_description;
      if (f.lmt1_mod_status) lmt1.mod_status = f.lmt1_mod_status;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const lmt3: any = {};
      if (f.lmt3_l92_date) lmt3.l92_date = f.lmt3_l92_date;
      if (f.lmt3_review_start_date) lmt3.review_start_date = f.lmt3_review_start_date;
      if (f.lmt3_review_date_minus_90) lmt3.review_date_minus_90 = f.lmt3_review_date_minus_90;
      if (f.lmt3_review_date_minus_10) lmt3.review_date_minus_10 = f.lmt3_review_date_minus_10;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const nots: any = {};
      if (f.nots_latest_note_date) nots.latest_note_date = f.nots_latest_note_date;
      if (f.nots_notes) nots.notes = f.nots_notes.split('\n').map((s) => s.trim()).filter(Boolean);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const haz1: any = {};
      if (f.haz1_policy_number) haz1.policy_number = f.haz1_policy_number;
      if (f.haz1_carrier) haz1.carrier = f.haz1_carrier;
      if (f.haz1_policy_expiry_date) haz1.policy_expiry_date = f.haz1_policy_expiry_date;
      if (f.haz1_policy_current !== '') haz1.policy_current = f.haz1_policy_current === 'true';
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const ana1: any = {};
      if (f.ana1_escrow_payment_amount) ana1.escrow_payment_amount = f.ana1_escrow_payment_amount;
      if (f.ana1_tax_bill_on_file !== '') ana1.tax_bill_on_file = f.ana1_tax_bill_on_file === 'true';
      if (f.ana1_tax_bill_date) ana1.tax_bill_date = f.ana1_tax_bill_date;
      if (f.ana1_escrow_current !== '') ana1.escrow_current = f.ana1_escrow_current === 'true';
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const screens: any = {};
      if (Object.keys(dlq1).length) screens.DLQ1 = dlq1;
      if (Object.keys(lmt1).length) screens.LMT1 = lmt1;
      if (Object.keys(lmt3).length) screens.LMT3 = lmt3;
      if (Object.keys(nots).length) screens.NOTS = nots;
      if (Object.keys(haz1).length) screens.HAZ1 = haz1;
      if (Object.keys(ana1).length) screens.ANA1 = ana1;
      if (Object.keys(screens).length) payload.screens = screens;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const hoa: any = {};
      if (f.hoa_exists !== '') hoa.hoa_exists = f.hoa_exists === 'true';
      if (f.hoa_monthly_amount) hoa.monthly_amount = f.hoa_monthly_amount;
      if (f.hoa_association_name) hoa.association_name = f.hoa_association_name;
      if (Object.keys(hoa).length) payload.hoa = hoa;
      if (mspModal === 'create') {
        const res = await createMsp(payload);
        setRecords((prev) => [...prev, res.data]);
        toast.success('MSP record created');
      } else if (editMsp) {
        const res = await updateMsp(editMsp.loan_id, payload);
        setRecords((prev) => prev.map((r) => r.loan_id === editMsp.loan_id ? res.data : r));
        toast.success('MSP record updated');
      }
      setMspModal(null);
    } catch { toast.error('Failed to save MSP record'); }
    finally { setSavingMsp(false); }
  };
  const handleDeleteMsp = async (loan_id: string) => {
    if (!window.confirm(`Delete MSP record for loan ${loan_id}?`)) return;
    try {
      await deleteMsp(loan_id);
      setRecords((prev) => prev.filter((r) => r.loan_id !== loan_id));
      toast.success('MSP record deleted');
    } catch { toast.error('Failed to delete MSP record'); }
  };

  useEffect(() => {
    fetchList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      {/* Page header */}
      <div className="mb-6 border-l-4 border-usb-navy pl-4">
        <h1 className="text-2xl font-bold text-usb-navy">MSP – Servicer Portal</h1>
        <p className="text-sm text-gray-500 mt-1">System of record data by loan</p>
      </div>
      {role === 'admin' && (
        <div className="mb-4 flex justify-end">
          <button onClick={openCreateMsp} className="bg-usb-navy text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-blue-900 transition-colors shadow-sm">
            + Create MSP
          </button>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <LoadingSpinner size="lg" message="Loading MSP records…" />
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <p className="text-red-700 font-medium mb-3">Failed to load MSP records.</p>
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
                  <th className="px-4 py-3">Borrower Name</th>
                  <th className="px-4 py-3">Co-Borrower</th>
                  <th className="px-4 py-3">UPB Balance</th>
                  <th className="px-4 py-3">Property State</th>
                  <th className="px-4 py-3">Months Delinquent</th>
                  <th className="px-4 py-3">Investor Type</th>
                  <th className="px-4 py-3">Loan Status</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {records.map((row) => {
                  const dlq = row.screens?.DLQ1;
                  const lmt = row.screens?.LMT1;
                  return (
                    <tr key={row.loan_id} className="hover:bg-usb-gray transition-colors">
                      <td className="px-4 py-3 font-mono text-usb-navy font-medium">
                        {row.loan_id}
                      </td>
                      <td className="px-4 py-3 text-gray-700">{row.borrower_name ?? '—'}</td>
                      <td className="px-4 py-3 text-gray-700">{row.coborrower_name ?? '—'}</td>
                      <td className="px-4 py-3 text-gray-700">{dlq?.upb_balance ?? '—'}</td>
                      <td className="px-4 py-3 text-gray-700">{dlq?.property_state ?? '—'}</td>
                      <td className="px-4 py-3 text-gray-700">
                        {dlq?.months_delinquent !== undefined ? (
                          <span
                            className={`font-semibold ${
                              Number(dlq.months_delinquent) > 3
                                ? 'text-red-600'
                                : 'text-gray-700'
                            }`}
                          >
                            {dlq.months_delinquent}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="px-4 py-3 text-gray-700">{dlq?.investor_type ?? '—'}</td>
                      <td className="px-4 py-3 text-gray-700">
                        {lmt?.loan_type_status ?? '—'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2 flex-wrap">
                          <button
                            onClick={() => navigate(`/Mortgage_Assistance/msp/${row.loan_id}`)}
                            className="bg-usb-navy text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-blue-900 transition-colors whitespace-nowrap"
                          >
                            Open MSP
                          </button>
                          {role === 'admin' && (
                            <>
                              <button onClick={() => openEditMsp(row)} className="bg-blue-50 text-blue-600 border border-blue-200 text-xs font-semibold px-2.5 py-1.5 rounded hover:bg-blue-100 transition-colors">Edit</button>
                              <button onClick={() => handleDeleteMsp(row.loan_id)} className="bg-red-50 text-red-600 border border-red-200 text-xs font-semibold px-2.5 py-1.5 rounded hover:bg-red-100 transition-colors">Delete</button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {records.length === 0 && (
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

      {/* MSP Create / Edit Modal */}
      {mspModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-lg font-bold text-usb-navy">
                {mspModal === 'create' ? 'Create MSP Record' : 'Edit MSP Record'}
              </h2>
            </div>
            <div className="overflow-y-auto p-6 flex-1">
              <MSec label="Basic Info" />
              <div className="mb-3">
                <MF label="Loan ID *" value={mspForm.loan_id} onChange={(v) => setMspForm((f) => ({ ...f, loan_id: v }))} disabled={mspModal === 'edit'} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <MF label="Borrower Name" value={mspForm.borrower_name} onChange={(v) => setMspForm((f) => ({ ...f, borrower_name: v }))} />
                <MF label="Co-Borrower Name" value={mspForm.coborrower_name} onChange={(v) => setMspForm((f) => ({ ...f, coborrower_name: v }))} />
              </div>

              <MSec label="DLQ1 – Delinquency" />
              <div className="grid grid-cols-2 gap-3">
                <MF label="UPB Balance" value={mspForm.dlq1_upb_balance} onChange={(v) => setMspForm((f) => ({ ...f, dlq1_upb_balance: v }))} />
                <MF label="Months Delinquent" value={mspForm.dlq1_months_delinquent} onChange={(v) => setMspForm((f) => ({ ...f, dlq1_months_delinquent: v }))} />
                <MF label="Property Address" value={mspForm.dlq1_property_address} onChange={(v) => setMspForm((f) => ({ ...f, dlq1_property_address: v }))} />
                <MF label="Mailing Address" value={mspForm.dlq1_mailing_address} onChange={(v) => setMspForm((f) => ({ ...f, dlq1_mailing_address: v }))} />
                <MF label="Investor Type" value={mspForm.dlq1_investor_type} onChange={(v) => setMspForm((f) => ({ ...f, dlq1_investor_type: v }))} />
                <MF label="Investor Subtype" value={mspForm.dlq1_investor_subtype} onChange={(v) => setMspForm((f) => ({ ...f, dlq1_investor_subtype: v }))} />
                <MF label="Loan Type" value={mspForm.dlq1_loan_type} onChange={(v) => setMspForm((f) => ({ ...f, dlq1_loan_type: v }))} />
                <MF label="Property State" value={mspForm.dlq1_property_state} onChange={(v) => setMspForm((f) => ({ ...f, dlq1_property_state: v }))} />
                <MF label="# of Borrowers" value={mspForm.dlq1_number_of_borrowers} onChange={(v) => setMspForm((f) => ({ ...f, dlq1_number_of_borrowers: v }))} />
                <MF label="Due Date" type="date" value={mspForm.dlq1_due_date} onChange={(v) => setMspForm((f) => ({ ...f, dlq1_due_date: v }))} />
              </div>

              <MSec label="LMT1 – Loan Modification" />
              <div className="grid grid-cols-2 gap-3">
                <MF label="Loan Type Status" value={mspForm.lmt1_loan_type_status} onChange={(v) => setMspForm((f) => ({ ...f, lmt1_loan_type_status: v }))} />
                <MF label="Status Description" value={mspForm.lmt1_status_description} onChange={(v) => setMspForm((f) => ({ ...f, lmt1_status_description: v }))} />
                <MF label="Mod Status" value={mspForm.lmt1_mod_status} onChange={(v) => setMspForm((f) => ({ ...f, lmt1_mod_status: v }))} />
              </div>

              <MSec label="LMT3 – Timeline Dates" />
              <div className="grid grid-cols-2 gap-3">
                <MF label="L92 Date" type="date" value={mspForm.lmt3_l92_date} onChange={(v) => setMspForm((f) => ({ ...f, lmt3_l92_date: v }))} />
                <MF label="Review Start Date" type="date" value={mspForm.lmt3_review_start_date} onChange={(v) => setMspForm((f) => ({ ...f, lmt3_review_start_date: v }))} />
                <MF label="Review Date −90" type="date" value={mspForm.lmt3_review_date_minus_90} onChange={(v) => setMspForm((f) => ({ ...f, lmt3_review_date_minus_90: v }))} />
                <MF label="Review Date −10" type="date" value={mspForm.lmt3_review_date_minus_10} onChange={(v) => setMspForm((f) => ({ ...f, lmt3_review_date_minus_10: v }))} />
              </div>

              <MSec label="NOTS – Notes" />
              <div className="grid grid-cols-2 gap-3 mb-3">
                <MF label="Latest Note Date" type="date" value={mspForm.nots_latest_note_date} onChange={(v) => setMspForm((f) => ({ ...f, nots_latest_note_date: v }))} />
              </div>
              <MT label="Notes (one per line)" value={mspForm.nots_notes} onChange={(v) => setMspForm((f) => ({ ...f, nots_notes: v }))} />

              <MSec label="HAZ1 – Hazard Insurance" />
              <div className="grid grid-cols-2 gap-3">
                <MF label="Policy Number" value={mspForm.haz1_policy_number} onChange={(v) => setMspForm((f) => ({ ...f, haz1_policy_number: v }))} />
                <MF label="Carrier" value={mspForm.haz1_carrier} onChange={(v) => setMspForm((f) => ({ ...f, haz1_carrier: v }))} />
                <MF label="Policy Expiry Date" type="date" value={mspForm.haz1_policy_expiry_date} onChange={(v) => setMspForm((f) => ({ ...f, haz1_policy_expiry_date: v }))} />
                <MS label="Policy Current" value={mspForm.haz1_policy_current} onChange={(v) => setMspForm((f) => ({ ...f, haz1_policy_current: v }))} />
              </div>

              <MSec label="ANA1 – Escrow Analysis" />
              <div className="grid grid-cols-2 gap-3">
                <MF label="Escrow Payment Amount" value={mspForm.ana1_escrow_payment_amount} onChange={(v) => setMspForm((f) => ({ ...f, ana1_escrow_payment_amount: v }))} />
                <MF label="Tax Bill Date" type="date" value={mspForm.ana1_tax_bill_date} onChange={(v) => setMspForm((f) => ({ ...f, ana1_tax_bill_date: v }))} />
                <MS label="Tax Bill on File" value={mspForm.ana1_tax_bill_on_file} onChange={(v) => setMspForm((f) => ({ ...f, ana1_tax_bill_on_file: v }))} />
                <MS label="Escrow Current" value={mspForm.ana1_escrow_current} onChange={(v) => setMspForm((f) => ({ ...f, ana1_escrow_current: v }))} />
              </div>

              <MSec label="HOA" />
              <div className="grid grid-cols-2 gap-3">
                <MS label="HOA Exists" value={mspForm.hoa_exists} onChange={(v) => setMspForm((f) => ({ ...f, hoa_exists: v }))} />
                <MF label="Monthly Amount" value={mspForm.hoa_monthly_amount} onChange={(v) => setMspForm((f) => ({ ...f, hoa_monthly_amount: v }))} />
                <MF label="Association Name" value={mspForm.hoa_association_name} onChange={(v) => setMspForm((f) => ({ ...f, hoa_association_name: v }))} />
              </div>
            </div>
            <div className="p-6 border-t border-gray-100 flex gap-3">
              <button onClick={handleSaveMsp} disabled={savingMsp || !mspForm.loan_id}
                className="flex-1 bg-usb-navy text-white font-semibold py-2.5 rounded-lg hover:bg-blue-900 disabled:opacity-50 disabled:cursor-not-allowed text-sm transition-colors">
                {savingMsp ? 'Saving…' : mspModal === 'create' ? 'Create' : 'Save Changes'}
              </button>
              <button onClick={() => setMspModal(null)}
                className="flex-1 border border-gray-300 text-gray-700 font-semibold py-2.5 rounded-lg hover:bg-gray-50 text-sm transition-colors">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const MSec: React.FC<{ label: string }> = ({ label }) => (
  <div className="text-xs font-bold text-gray-500 uppercase tracking-wider bg-gray-50 rounded px-2 py-1.5 mt-4 mb-2">{label}</div>
);
const MF: React.FC<{ label: string; value: string; onChange: (v: string) => void; disabled?: boolean; type?: string }> = ({ label, value, onChange, disabled, type = 'text' }) => (
  <div>
    <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
    <input type={type} value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled}
      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-usb-navy disabled:bg-gray-50" />
  </div>
);
const MS: React.FC<{ label: string; value: string; onChange: (v: string) => void }> = ({ label, value, onChange }) => (
  <div>
    <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
    <select value={value} onChange={(e) => onChange(e.target.value)}
      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-usb-navy bg-white">
      <option value="">—</option>
      <option value="true">Yes</option>
      <option value="false">No</option>
    </select>
  </div>
);
const MT: React.FC<{ label: string; value: string; onChange: (v: string) => void }> = ({ label, value, onChange }) => (
  <div>
    <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
    <textarea rows={3} value={value} onChange={(e) => onChange(e.target.value)}
      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-usb-navy resize-none" />
  </div>
);

export default MSPListPage;
