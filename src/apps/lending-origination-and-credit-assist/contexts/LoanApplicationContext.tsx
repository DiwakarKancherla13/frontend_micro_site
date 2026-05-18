import React, { createContext, useContext, useState, useCallback } from 'react';

export type StepStatus = 'pending' | 'in-progress' | 'completed' | 'error';

export interface UploadedDocument {
  id: string;
  name: string;
  type: string;
  file: File;
  uploadedAt: Date;
}

export interface FinancialAnalysis {
  totalAssets: number;
  totalLiabilities: number;
  netIncome: number;
  revenueGrowth: number;
  debtToEquityRatio: number;
  currentRatio: number;
  analyzedAt: Date;
}

export interface PolicyDecision {
  overallStatus: 'pass' | 'exception' | 'fail';
  criteria: {
    name: string;
    status: 'pass' | 'exception' | 'fail';
    message: string;
  }[];
  evaluatedAt: Date;
}

export interface RiskAssessment {
  riskRating: 'low' | 'medium' | 'high';
  riskScore: number;
  keyFindings: string[];
  recommendations: string[];
  assessedAt: Date;
}

export interface LoanDecision {
  status: 'eligible' | 'conditionally-eligible' | 'not-eligible';
  recommendedProduct: string;
  maxLoanAmount: number;
  interestRate: number;
  nextSteps: string[];
  emailSent: boolean;
  decidedAt: Date;
}

export interface AgentDebugLog {
  step: number;
  agentName: string;
  timestamp: Date;
  input: unknown;
  rawResponse: string;
  parsedOutput: unknown;
}

interface StepState {
  status: StepStatus;
  completedAt?: Date;
  errorMessage?: string;
}

export interface AssetInfo {
  name: string;
  assetId: string;
}

interface LoanApplicationState {
  currentStep: number;
  steps: StepState[];
  documents: UploadedDocument[];
  assetIds: AssetInfo[];
  financialAnalysis: FinancialAnalysis | null;
  policyDecision: PolicyDecision | null;
  riskAssessment: RiskAssessment | null;
  loanDecision: LoanDecision | null;
  debugLogs: AgentDebugLog[];
}

interface LoanApplicationContextType {
  state: LoanApplicationState;
  setDocuments: (documents: UploadedDocument[]) => void;
  setAssetIds: (assets: AssetInfo[]) => void;
  setFinancialAnalysis: (analysis: FinancialAnalysis) => void;
  setPolicyDecision: (decision: PolicyDecision) => void;
  setRiskAssessment: (assessment: RiskAssessment) => void;
  setLoanDecision: (decision: LoanDecision) => void;
  updateStepStatus: (stepIndex: number, status: StepStatus, errorMessage?: string) => void;
  goToStep: (step: number) => void;
  resetApplication: () => void;
  addDebugLog: (log: AgentDebugLog) => void;
}

const initialState: LoanApplicationState = {
  currentStep: 0,
  steps: [
    { status: 'pending' },
    { status: 'pending' },
    { status: 'pending' },
    { status: 'pending' },
    { status: 'pending' },
  ],
  documents: [],
  assetIds: [],
  financialAnalysis: null,
  policyDecision: null,
  riskAssessment: null,
  loanDecision: null,
  debugLogs: [],
};

const LoanApplicationContext = createContext<LoanApplicationContextType | undefined>(undefined);

export function LoanApplicationProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<LoanApplicationState>(initialState);

  const setDocuments = useCallback((documents: UploadedDocument[]) => {
    setState(prev => ({ ...prev, documents }));
  }, []);
  const setAssetIds = useCallback((assetIds: AssetInfo[]) => {
    setState(prev => ({ ...prev, assetIds }));
  }, []);
  const setFinancialAnalysis = useCallback((analysis: FinancialAnalysis) => {
    setState(prev => ({ ...prev, financialAnalysis: analysis }));
  }, []);
  const setPolicyDecision = useCallback((decision: PolicyDecision) => {
    setState(prev => ({ ...prev, policyDecision: decision }));
  }, []);
  const setRiskAssessment = useCallback((assessment: RiskAssessment) => {
    setState(prev => ({ ...prev, riskAssessment: assessment }));
  }, []);
  const setLoanDecision = useCallback((decision: LoanDecision) => {
    setState(prev => ({ ...prev, loanDecision: decision }));
  }, []);
  const updateStepStatus = useCallback((stepIndex: number, status: StepStatus, errorMessage?: string) => {
    setState(prev => {
      const newSteps = [...prev.steps];
      newSteps[stepIndex] = {
        status,
        completedAt: status === 'completed' ? new Date() : undefined,
        errorMessage: status === 'error' ? errorMessage : undefined,
      };
      return { ...prev, steps: newSteps };
    });
  }, []);
  const goToStep = useCallback((step: number) => {
    setState(prev => ({ ...prev, currentStep: step }));
  }, []);
  const resetApplication = useCallback(() => {
    setState(initialState);
  }, []);
  const addDebugLog = useCallback((log: AgentDebugLog) => {
    setState(prev => ({ ...prev, debugLogs: [...prev.debugLogs, log] }));
  }, []);

  return (
    <LoanApplicationContext.Provider
      value={{
        state,
        setDocuments,
        setAssetIds,
        setFinancialAnalysis,
        setPolicyDecision,
        setRiskAssessment,
        setLoanDecision,
        updateStepStatus,
        goToStep,
        resetApplication,
        addDebugLog,
      }}
    >
      {children}
    </LoanApplicationContext.Provider>
  );
}

export function useLoanApplication() {
  const context = useContext(LoanApplicationContext);
  if (context === undefined) {
    throw new Error('useLoanApplication must be used within a LoanApplicationProvider');
  }
  return context;
}
