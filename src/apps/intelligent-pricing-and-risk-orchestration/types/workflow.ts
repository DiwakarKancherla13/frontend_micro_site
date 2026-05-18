export interface WorkflowStep {
  step: string;
  agent: string;
  result: Record<string, unknown>;
  status: 'completed' | 'failed';
}

export interface WorkflowFinalResult {
  providerType: 'PARTNER' | 'NON_PARTNER';
  riskLevel: 'HIGH' | 'LOW';
  claimInserted: boolean;
  invoiceUpdated?: boolean;
  invoiceStatus?: 'Approved' | 'Rejected';
  validationFailed?: boolean;
  validationResult?: Record<string, unknown>;
}

export interface WorkflowResponse {
  success: boolean;
  steps: WorkflowStep[];
  finalResult?: WorkflowFinalResult;
  error?: string;
}

export interface WorkflowStatus {
  isRunning: boolean;
  currentStep: string | null;
  completedSteps: string[];
  failedSteps: string[];
  steps: WorkflowStep[];
  finalResult?: WorkflowFinalResult;
  error: string | null;
}

export interface WorkflowStartResponse {
  success: boolean;
  error?: string;
}

export const STEP_NAMES: Record<string, string> = {
  extraction: 'Data Extraction',
  validation: 'Document Validation',
  riskDetection: 'Risk Detection',
  dataInsertion: 'Data Processing',
};

export const AGENT_DISPLAY_NAMES: Record<string, string> = {
  'Policy-Data Extraction Agent': 'Data Extraction',
  'Policy-Partner Data Validation Agent': 'Partner Validation',
  'Policy-Non-Partner Data Validation Agent': 'Non-Partner Validation',
  'Policy-Partner Risk Detection Agent': 'Partner Risk Analysis',
  'Policy-Non-Partner Risk Detection Agent': 'Non-Partner Risk Analysis',
  'Partner-High-Risk-Data-Insertion-Agent': 'High Risk Processing',
  'Partner-Low-Risk-Data-Insertion-Agent': 'Low Risk Processing',
  'Non-Partner-High-Risk-Data-Insertion-Agent': 'High Risk Processing',
  'Non-Partner-Low-Risk-Data-Insertion-Agent': 'Low Risk Processing',
};
