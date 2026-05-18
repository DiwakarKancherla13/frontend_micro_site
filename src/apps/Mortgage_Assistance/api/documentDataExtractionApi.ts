import { agentApi } from './api';

export interface IncomeSource {
  type?: string;
  employer_name?: string;
  gross_monthly_amount?: string;
}

export interface MAAExtraction {
  borrower_name?: string;
  ssn_last4?: string;
  loan_number?: string;
  property_address?: string;
  mailing_address?: string;
  desired_workflow?: string;
  occupancy_status?: string;
  hoa_indicated?: string;
  hardship_reason?: string;
  hardship_start_date?: string;
  income_sources?: IncomeSource[];
  other_income_amount?: string;
  other_income_description?: string;
  borrower_signature?: string;
  borrower_sig_date?: string;
  coborrower_name?: string;
  coborrower_signature?: string;
  coborrower_sig_date?: string;
}

export interface MAAExtractionResponse {
  loan_id: string;
  doc_id?: string;
  asset_ids?: string[];
  status: string;
  extraction?: MAAExtraction;
  error?: string;
  created_at?: string;
  updated_at?: string;
}

/** POST /document-extraction/{loan_id} — run document extraction agent and store result */
export const extractMaa = (loan_id: string) =>
  agentApi.post<MAAExtractionResponse>(`/document-extraction/${loan_id}`, null, { timeout: 180000 });

/** GET /document-extraction/{loan_id} — fetch stored extraction result */
export const getMaaExtraction = (loan_id: string) =>
  agentApi.get<MAAExtractionResponse>(`/document-extraction/${loan_id}`);

/** PUT /document-extraction/{loan_id} — update corrected extraction fields */
export const updateMaaExtraction = (loan_id: string, extraction: MAAExtraction) =>
  agentApi.put<MAAExtractionResponse>(`/document-extraction/${loan_id}`, extraction);
