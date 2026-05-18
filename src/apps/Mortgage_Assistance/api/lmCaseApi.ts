import { api } from './api';

export interface EligibilityCheck {
  check_number: number;
  check_name: string;
  check_status: 'PASSED' | 'FAILED' | 'SKIPPED' | string;
  check_reason: string;
}

export interface LMCaseResult {
  loan_id: string;
  eligibility_checks: EligibilityCheck[];
  overall_eligibility: string;
  overall_reason: string;
  lm_case_decision: string;
}

export interface LMCaseResponse {
  loan_id: string;
  status: string;
  decision: string | null;
  result: LMCaseResult | null;
  error: string | null;
  created_at?: string;
  updated_at?: string | null;
}

/** GET /api/lm-case/{loan_id} — fetch existing LM case result */
export const getLmCase = (loan_id: string) =>
  api.get<LMCaseResponse>(`/api/lm-case/${loan_id}`);

/** POST /api/lm-case/{loan_id} — run LM case eligibility evaluation */
export const createLmCase = (loan_id: string) =>
  api.post<LMCaseResponse>(`/api/lm-case/${loan_id}`, null, { timeout: 180000 });
