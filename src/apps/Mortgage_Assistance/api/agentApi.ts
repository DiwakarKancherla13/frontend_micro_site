import { agentApi } from './api';

export interface AssignLoanRequest {
  loan_id: string;
}

export interface AssignLoanResponse {
  loan_id: string;
  case_id: string;
  package_status?: number;
  assigned_user_id?: number;
  assigned_user_name?: string;
  status?: string;
  assigned_evaluator_id?: string;
  assignment_timestamp: string;
}

export interface BpmAnalysisRequest {
  loan_id: string;
  case_id: string;
  assigned_evaluator_id: string;
  assignment_timestamp: string;
}

export interface ARTAnswer {
  question_id: string;
  question: string;
  answer: string | boolean | number;
  confidence: number;
  explanation: string;
}

export interface Stip {
  stip_id: string;
  question_id: string;
  category: string;
  document_required: string;
  reason: string;
}

export interface DecisionTreeOutput {
  loan_id: string;
  borrower_name: string;
  evaluation_date: string;
  overall_confidence: number;
  answers: ARTAnswer[];
  stip_count: number;
  stip_list: Stip[];
}

export interface StipAccumulationOutput {
  loan_id: string;
  borrower_name: string;
  evaluation_date: string;
  verdict: string;
  verdict_reason: string;
  overall_confidence: number;
  low_confidence_flags: unknown[];
  stip_count: number;
  stip_list: Stip[];
  dm712_required: boolean;
  summary: {
    total_questions: number;
    passed: number;
    failed: number;
    low_confidence: number;
  };
}

export interface ARTOrchestratorOutput {
  loan_id: string;
  decision_tree_agent_output: DecisionTreeOutput;
  stip_accumulation_agent_output: StipAccumulationOutput;
}

// AggregatorOutput is the raw response from /api/agent/aggregate
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AggregatorOutput = Record<string, any>;

export const assignLoan = (loan_id: string) =>
  agentApi.post<AssignLoanResponse>('/api/agent/assign-loan', { loan_id }, { timeout: 120000 });

export const analyzeBpm = (data: BpmAnalysisRequest) =>
  agentApi.post('/api/agent/bpm-analysis', data, { timeout: 120000 });

export const aggregateLoan = (loan_id: string) =>
  agentApi.post<AggregatorOutput>('/api/agent/aggregate', { loan_id }, { timeout: 180000 });

export const orchestrateART = (aggregatorOutput: AggregatorOutput) =>
  agentApi.post<ARTOrchestratorOutput>('/api/agent/art-orchestrate', aggregatorOutput, { timeout: 360000 });

export const artOrchestrate = (loan_id: string) =>
  agentApi.post<ARTOrchestratorOutput>(`/api/agent/art-orchestrate/${loan_id}`, null, { timeout: 360000 });
