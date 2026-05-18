export interface Customer {
  customer_id: string;
  customer_name: string;
  customer_email: string;
  customer_mobile: string;
  customer_age: number;
}

export interface Company {
  company_name: string;
  company_email: string;
  company_address: string;
}

export interface Policy {
  policy_id: string;
  policy_name: string;
  customer_id: string;
  policy_amount: number;
  policy_utilised: number;
  policy_category: string;
  policy_start_date: string;
  policy_end_date: string;
  policy_status: "Active" | "Expired";
}

export interface Invoice {
  invoice_number: string;
  customer_email: string;
  company_name: string;
  bill_amount: number;
  bill_date: string;
  bill_status: "Approved" | "Pending" | "Rejected";
}

export interface Claim {
  claim_id: string;
  policy_id: string;
  customer_id: string;
  claim_date: string;
  claim_amount: number;
  claim_reason: string;
  claim_status: "Pending" | "Approved" | "Rejected";
  claim_feedback: string;
  company_name: string;
  invoice_number: string;
}

export interface User {
  name: string;
  email: string;
}
