import { api } from './api';

export interface MSPResponse {
  loan_id: string;
  borrower_name?: string;
  coborrower_name?: string;
  hoa?: {
    hoa_exists?: string;
    monthly_amount?: string;
    association_name?: string;
  };
  screens?: {
    DLQ1?: {
      upb_balance?: string;
      property_address?: string;
      mailing_address?: string;
      number_of_borrowers?: string;
      investor_type?: string;
      investor_subtype?: string;
      loan_type?: string;
      due_date?: string;
      months_delinquent?: string;
      property_state?: string;
    };
    LMT1?: {
      loan_type_status?: string;
      status_description?: string;
      mod_status?: string;
    };
    LMT3?: {
      l92_date?: string;
      review_start_date?: string;
      review_date_minus_90?: string;
      review_date_minus_10?: string;
    };
    NOTS?: {
      latest_note_date?: string;
      notes?: string[];
    };
    HAZ1?: {
      policy_number?: string;
      carrier?: string;
      policy_expiry_date?: string;
      policy_current?: string;
    };
    ANA1?: {
      escrow_payment_amount?: string;
      tax_bill_on_file?: string;
      tax_bill_date?: string;
      escrow_current?: string;
    };
  };
}

export const getMspList = () =>
  api.get<MSPResponse[]>('/api/msp/');

export const getMsp = (loan_id: string) =>
  api.get<MSPResponse>(`/api/msp/${loan_id}`);

export const createMsp = (data: Partial<MSPResponse>) =>
  api.post<MSPResponse>('/api/msp/', data);

export const updateMsp = (loan_id: string, data: Partial<MSPResponse>) =>
  api.put<MSPResponse>(`/api/msp/${loan_id}`, data);

export const deleteMsp = (loan_id: string) =>
  api.delete(`/api/msp/${loan_id}`);
