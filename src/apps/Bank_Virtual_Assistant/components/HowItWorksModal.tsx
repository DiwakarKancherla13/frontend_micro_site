import { X } from "lucide-react";

interface Props {
  onClose: () => void;
}

const testCases = [
  {
    txn: "TXN001",
    title: "International Fraud — Romania",
    chat: [
      { role: "Customer", text: "My card was declined when I tried to buy a laptop for £2,499." },
      { role: "Agent", text: "I'm sorry to hear that. Could you please provide your Customer ID and Transaction ID so I can look into this?" },
      { role: "Customer", text: "Customer ID: CUST001, Transaction ID: TXN001" },
    ],
    steps: [
      "Validate CUST001 exists in customer database",
      "Validate TXN001 belongs to CUST001",
      "Route to → Fraud Detection Agent",
      "Check fraud_score in EVISION_Fraud_Scores → Score: 92/100",
      "Check IP location → London (home) vs Romania (transaction) = 2,100 km mismatch",
      "Check device → unknown_device_XYZ789 (not in registered devices)",
      "Check transaction amount → £2,499 (above customer average)",
      "Decline transaction",
    ],
  },
  {
    txn: "TXN002",
    title: "Insufficient Funds — Netflix",
    chat: [
      { role: "Customer", text: "My Netflix payment failed." },
      { role: "Agent", text: "I'm sorry to hear that. Could you please provide your Customer ID and Transaction ID so I can look into this?" },
      { role: "Customer", text: "Customer ID: CUST001, Transaction ID: TXN002" },
    ],
    steps: [
      "Validate CUST001 exists in customer database",
      "Validate TXN002 belongs to CUST001",
      "Route to → Insufficient Fund / CPA Agent",
      "Check decline_code in DES_Transaction_Evaluations → Code: 58 (Insufficient Funds)",
      "Retrieve account balance from ATHENA_Account_Balances → £12.50",
      "Retrieve transaction amount → £15.99",
      "Calculate shortfall → £15.99 - £12.50 = £3.49",
      "Check overdraft facility availability for CUST001",
      "Check if CPA retry is scheduled",
      "Return balance summary and resolution options to customer",
    ],
  },
  {
    txn: "TXN003",
    title: "Incorrect CVV — Amazon",
    chat: [
      { role: "Customer", text: "My Amazon purchase for £89.99 was declined." },
      { role: "Agent", text: "I'm sorry to hear that. Could you please provide your Customer ID and Transaction ID so I can look into this?" },
      { role: "Customer", text: "Customer ID: CUST001, Transaction ID: TXN003" },
    ],
    steps: [
      "Validate CUST001 exists in customer database",
      "Validate TXN003 belongs to CUST001",
      "Route to → Payment Data Agent",
      "Check decline_code in DES_Transaction_Evaluations → Code: 91 (Incorrect CVV)",
      "Verify card number → Valid",
      "Verify card expiry → Valid",
      "Verify CVV → Mismatch detected",
      "Confirm card status → Active (no block)",
      "Confirm merchant → Amazon UK",
      "Return CVV error explanation and retry instructions to customer",
    ],
  },
  {
    txn: "TXN004",
    title: "Account Takeover — Singapore",
    chat: [
      { role: "Customer", text: "I got an alert about a gaming transaction for £500 that I didn't make." },
      { role: "Agent", text: "That's concerning. Could you please provide your Customer ID and Transaction ID so I can investigate immediately?" },
      { role: "Customer", text: "Customer ID: CUST001, Transaction ID: TXN004" },
    ],
    steps: [
      "Validate CUST001 exists in customer database",
      "Validate TXN004 belongs to CUST001",
      "Route to → ACTO Fraud Agent",
      "Check login IP → Bristol, UK (81.152.74.23) at 2:30 AM",
      "Check transaction IP → Singapore (103.45.78.92) at 3:22 AM",
      "Calculate geo distance → 10,800 km between login and transaction",
      "Check VPN status → VPN Detected on transaction IP",
      "Check transaction time → 3:22 AM (outside normal usage hours)",
      "Check merchant category → Foreign Gaming Site (high-risk)",
      "Check behavioral score → 15/100 (highly unusual)",
      "Calculate concern score → 85/100 (HIGH)",
      "Block transaction immediately",
      "Return account takeover summary and security actions to customer",
    ],
  },
  {
    txn: "TXN006",
    title: "Card Number Error — Tesco",
    chat: [
      { role: "Customer", text: "My Tesco purchase for £125.50 was declined." },
      { role: "Agent", text: "I'm sorry to hear that. Could you please provide your Customer ID and Transaction ID so I can look into this?" },
      { role: "Customer", text: "Customer ID: CUST001, Transaction ID: TXN006" },
    ],
    steps: [
      "Validate CUST001 exists in customer database",
      "Validate TXN006 belongs to CUST001",
      "Route to → Payment Data Agent",
      "Check decline_code in DES_Transaction_Evaluations → Code: 90 (Incorrect Card Number)",
      "Verify card number entered → Mismatch detected",
      "Verify CVV → Valid",
      "Verify card expiry → Valid",
      "Confirm card status → Active (no block or restriction)",
      "Confirm merchant → Tesco Extra",
      "Return card number error explanation and retry instructions to customer",
    ],
  },
  {
    txn: "TXN009",
    title: "Failed Login Attempts — Russia",
    chat: [
      { role: "Customer", text: "I got an alert about failed login attempts on my account." },
      { role: "Agent", text: "That's concerning. Could you please provide your Customer ID and Transaction ID from the alert?" },
      { role: "Customer", text: "Customer ID: CUST001, Transaction ID: TXN009" },
    ],
    steps: [
      "Validate CUST001 exists in customer database",
      "Validate TXN009 belongs to CUST001",
      "Route to → ACTO Fraud Agent",
      "Check Security_Profiles → failed_login_attempts = 3, account_locked = TRUE",
      "Check Authentication_Logs → 3 failed attempts at 10:28, 10:29, 10:30 AM",
      "Check originating IP → 198.51.100.78 (Russia)",
      "Calculate geo distance → 2,500 km from London",
      "Check device → unknown_device_STU901 (not in registered devices)",
      "Check VPN status → VPN Detected",
      "Check Proxy status → Proxy Detected",
      "Check fraud score in EVISION_Fraud_Scores → 88/100 (HIGH)",
      "Confirm account lock applied → Locked for 30 minutes from 10:30 AM",
      "Confirm unlock time → 11:00 AM",
      "Notify security team",
      "Create security incident → INC_004",
      "Return failed login summary and security action items to customer",
    ],
  },
];


export const HowItWorksModal = ({ onClose }: Props) => {
  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-white shadow-2xl w-full max-w-2xl h-full flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-primary text-white flex items-center justify-between px-6 py-4 flex-shrink-0">
          <div>
            <h2 className="text-lg font-bold">How It Works</h2>
            <p className="text-sm opacity-80">Fraud Remediation System — Test Case Examples</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/20 transition-colors"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto flex-1 p-6 space-y-6">
          {/* Test cases */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-primary uppercase tracking-wider">Test Cases</h3>
            {testCases.map((tc) => (
              <div key={tc.txn} className="border border-slate-200 rounded-lg overflow-hidden">
                <div className="bg-primary/10 border-b border-slate-200 px-4 py-2.5 flex items-center gap-2">
                  <span className="bg-primary text-white text-xs font-bold px-2 py-0.5 rounded-full">{tc.txn}</span>
                  <span className="font-semibold text-slate-800 text-sm">{tc.title}</span>
                </div>
                <div className="p-4 space-y-3">
                  {/* Chat log */}
                  <div className="bg-slate-50 rounded-lg p-3 space-y-1.5 text-sm border border-slate-100">
                    {tc.chat.map((line, i) => (
                      <p key={i}>
                        <span className={`font-semibold ${line.role === "Customer" ? "text-blue-700" : "text-primary"}`}>
                          {line.role}:
                        </span>{" "}
                        {line.text}
                      </p>
                    ))}
                  </div>
                  {/* Steps */}
                  <div>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Agent Steps</p>
                    <ol className="list-decimal list-inside space-y-1">
                      {tc.steps.map((step, i) => (
                        <li key={i} className="text-sm text-slate-700">{step}</li>
                      ))}
                    </ol>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
