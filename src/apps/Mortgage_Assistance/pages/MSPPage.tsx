import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getMsp, MSPResponse } from '../api/mspApi';
import LoadingSpinner from '../components/LoadingSpinner';

const MSPPage: React.FC = () => {
  const { loan_id } = useParams<{ loan_id: string }>();
  const navigate = useNavigate();
  const [msp, setMsp] = useState<MSPResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    DLQ1: true,
    LMT1: false,
    LMT3: false,
    NOTS: false,
    HAZ1: false,
    ANA1: false,
    HOA: false,
  });

  useEffect(() => {
    if (!loan_id) return;
    getMsp(loan_id)
      .then((res) => setMsp(res.data))
      .catch(() => toast.error('Failed to load MSP data'))
      .finally(() => setLoading(false));
  }, [loan_id]);

  const toggle = (key: string) =>
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <LoadingSpinner size="lg" message="Loading MSP data…" />
      </div>
    );
  }

  if (!msp) return <p className="text-center text-gray-500 py-20">MSP data not found.</p>;

  const s = msp.screens ?? {};

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center gap-3">
        <button
          onClick={() => navigate('/Mortgage_Assistance/msp')}
          className="text-usb-navy hover:text-blue-900 text-sm font-medium"
        >
          ← Back to MSP
        </button>
        <span className="text-gray-300">|</span>
        <div className="border-l-4 border-usb-navy pl-3">
        <h1 className="text-2xl font-bold text-usb-navy">MSP – Loan Data</h1>
        <p className="text-sm text-gray-500 mt-1">
          Loan ID: {msp.loan_id} · Borrower: {msp.borrower_name ?? '—'}
          {msp.coborrower_name ? ` / ${msp.coborrower_name}` : ''}
        </p>
        </div>
      </div>

      <div className="space-y-3">
        {/* DLQ1 */}
        <Accordion
          title="DLQ1 – Delinquency Info"
          open={expanded['DLQ1']}
          onToggle={() => toggle('DLQ1')}
        >
          {s.DLQ1 ? (
            <Grid>
              <KV label="Borrower" value={msp.borrower_name} />
              <KV label="Co-Borrower" value={msp.coborrower_name} />
              <KV label="UPB Balance" value={s.DLQ1.upb_balance} />
              <KV label="Property Address" value={s.DLQ1.property_address} />
              <KV label="Mailing Address" value={s.DLQ1.mailing_address} />
              <KV label="# Borrowers" value={s.DLQ1.number_of_borrowers} />
              <KV label="Investor Type" value={s.DLQ1.investor_type} />
              <KV label="Investor Subtype" value={s.DLQ1.investor_subtype} />
              <KV label="Loan Type" value={s.DLQ1.loan_type} />
              <KV label="Due Date" value={s.DLQ1.due_date} />
              <KV label="Months Delinquent" value={s.DLQ1.months_delinquent} />
              <KV label="Property State" value={s.DLQ1.property_state} />
            </Grid>
          ) : (
            <Empty />
          )}
        </Accordion>

        {/* LMT1 */}
        <Accordion
          title="LMT1 – Loan Modification Status"
          open={expanded['LMT1']}
          onToggle={() => toggle('LMT1')}
        >
          {s.LMT1 ? (
            <Grid>
              <KV label="Loan Type Status" value={s.LMT1.loan_type_status} />
              <KV label="Status Description" value={s.LMT1.status_description} />
              <KV label="Mod Status" value={s.LMT1.mod_status} />
            </Grid>
          ) : (
            <Empty />
          )}
        </Accordion>

        {/* LMT3 */}
        <Accordion
          title="LMT3 – Timeline Dates"
          open={expanded['LMT3']}
          onToggle={() => toggle('LMT3')}
        >
          {s.LMT3 ? (
            <Grid>
              <KV label="L92 Date" value={s.LMT3.l92_date} />
              <KV label="Review Start Date" value={s.LMT3.review_start_date} />
              <KV label="Review Date −90" value={s.LMT3.review_date_minus_90} />
              <KV label="Review Date −10" value={s.LMT3.review_date_minus_10} />
            </Grid>
          ) : (
            <Empty />
          )}
        </Accordion>

        {/* NOTS */}
        <Accordion
          title="NOTS – Notes"
          open={expanded['NOTS']}
          onToggle={() => toggle('NOTS')}
        >
          {s.NOTS ? (
            <div className="space-y-2">
              <p className="text-xs text-gray-500 mb-3">
                Latest Note: {s.NOTS.latest_note_date ?? '—'}
              </p>
              {s.NOTS.notes && s.NOTS.notes.length > 0 ? (
                s.NOTS.notes.map((note, i) => (
                  <div
                    key={i}
                    className="border-l-2 border-usb-navy pl-3 py-1 text-sm text-gray-700"
                  >
                    {note}
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-400">No notes available.</p>
              )}
            </div>
          ) : (
            <Empty />
          )}
        </Accordion>

        {/* HAZ1 */}
        <Accordion
          title="HAZ1 – Hazard Insurance"
          open={expanded['HAZ1']}
          onToggle={() => toggle('HAZ1')}
        >
          {s.HAZ1 ? (
            <Grid>
              <KV label="Carrier" value={s.HAZ1.carrier} />
              <KV label="Policy Number" value={s.HAZ1.policy_number} />
              <KV label="Policy Expiry" value={s.HAZ1.policy_expiry_date} />
              <KV
                label="Policy Current"
                value={
                  s.HAZ1.policy_current !== undefined ? (
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                        s.HAZ1.policy_current === 'Yes' || s.HAZ1.policy_current === 'true'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {s.HAZ1.policy_current}
                    </span>
                  ) : undefined
                }
              />
            </Grid>
          ) : (
            <Empty />
          )}
        </Accordion>

        {/* ANA1 */}
        <Accordion
          title="ANA1 – Escrow / Tax"
          open={expanded['ANA1']}
          onToggle={() => toggle('ANA1')}
        >
          {s.ANA1 ? (
            <Grid>
              <KV label="Escrow Payment" value={s.ANA1.escrow_payment_amount} />
              <KV label="Tax Bill On File" value={s.ANA1.tax_bill_on_file} />
              <KV label="Tax Bill Date" value={s.ANA1.tax_bill_date} />
              <KV label="Escrow Current" value={s.ANA1.escrow_current} />
            </Grid>
          ) : (
            <Empty />
          )}
        </Accordion>

        {/* HOA */}
        <Accordion
          title="HOA"
          open={expanded['HOA']}
          onToggle={() => toggle('HOA')}
        >
          {msp.hoa ? (
            <Grid>
              <KV label="HOA Exists" value={msp.hoa.hoa_exists} />
              <KV label="Association Name" value={msp.hoa.association_name} />
              <KV label="Monthly Amount" value={msp.hoa.monthly_amount} />
            </Grid>
          ) : (
            <Empty />
          )}
        </Accordion>
      </div>
    </div>
  );
};

// Sub-components
const Accordion: React.FC<{
  title: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}> = ({ title, open, onToggle, children }) => (
  <div className="bg-white rounded-xl shadow-sm border border-[#E2E8F0] overflow-hidden">
    <button
      onClick={onToggle}
      className="w-full flex items-center justify-between px-5 py-3.5 text-left hover:bg-usb-gray transition-colors"
    >
      <span className="font-semibold text-usb-navy text-sm">{title}</span>
      <span className="text-gray-400 text-lg leading-none">{open ? '▲' : '▼'}</span>
    </button>
    {open && <div className="px-5 pb-5 pt-3">{children}</div>}
  </div>
);

const Grid: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2">{children}</div>
);

const KV: React.FC<{ label: string; value?: React.ReactNode }> = ({ label, value }) => (
  <div className="flex gap-2 text-sm">
    <dt className="text-gray-500 w-36 shrink-0">{label}</dt>
    <dd className="text-gray-800 font-medium">{value ?? <span className="text-gray-400">—</span>}</dd>
  </div>
);

const Empty: React.FC = () => (
  <p className="text-sm text-gray-400">No data available.</p>
);

export default MSPPage;
