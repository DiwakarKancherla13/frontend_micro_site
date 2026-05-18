import { supabase } from '@/apps/lending-origination-and-credit-assist/integrations/supabase/client';
import {
  FinancialAnalysis,
  PolicyDecision,
  RiskAssessment,
  LoanDecision,
  UploadedDocument,
  AssetInfo,
} from '@/apps/lending-origination-and-credit-assist/contexts/LoanApplicationContext';

export function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export interface AgentResult<T> {
  data: T;
  rawResponse: string;
  inputSent: unknown;
}

async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = reject;
  });
}

export async function uploadDocumentAssets(
  documents: UploadedDocument[],
  userId: string,
  sessionId: string
): Promise<{ assetIds: AssetInfo[]; errors: string[] }> {
  const documentData = await Promise.all(
    documents.map(async (doc) => ({
      name: doc.name,
      type: doc.type,
      content: await fileToBase64(doc.file),
    }))
  );
  const { data, error } = await supabase.functions.invoke('upload-assets', {
    body: { documents: documentData, userId, sessionId },
  });
  if (error) throw new Error(error.message || 'Failed to upload assets');
  return { assetIds: data.uploadedAssets || [], errors: data.errors || [] };
}

export async function validateDocumentsWithLyzr(
  documents: UploadedDocument[],
  userId: string,
  sessionId: string
): Promise<AgentResult<{ valid: boolean; message: string; assetIds: AssetInfo[] }>> {
  const { assetIds, errors } = await uploadDocumentAssets(documents, userId, sessionId);
  if (assetIds.length === 0) {
    throw new Error('Failed to upload any documents as assets: ' + (errors.join(', ') || 'Unknown error'));
  }
  const documentInfo = documents.map(doc => {
    const asset = assetIds.find(a => a.name === doc.name);
    return { name: doc.name, type: doc.type, size: doc.file.size, assetId: asset?.assetId || null };
  });
  const inputSent = { documents: documentInfo, assetIds, userId, sessionId };
  const { data, error } = await supabase.functions.invoke('validate-documents', { body: inputSent });
  if (error) throw new Error(error.message || 'Failed to validate documents');
  return {
    data: { valid: data.valid, message: data.message, assetIds },
    rawResponse: data.agentResponse || '',
    inputSent,
  };
}

export async function analyzeFinancials(
  assetIds: AssetInfo[],
  userId: string,
  sessionId: string
): Promise<AgentResult<FinancialAnalysis>> {
  const inputSent = { assetIds, userId, sessionId };
  const { data, error } = await supabase.functions.invoke('analyze-financials', { body: inputSent });
  if (error) throw new Error(error.message || 'Failed to analyze financials');
  return {
    data: {
      totalAssets: data.totalAssets,
      totalLiabilities: data.totalLiabilities,
      netIncome: data.netIncome,
      revenueGrowth: data.revenueGrowth,
      debtToEquityRatio: data.debtToEquityRatio,
      currentRatio: data.currentRatio,
      analyzedAt: new Date(data.analyzedAt),
    },
    rawResponse: data.agentResponse || '',
    inputSent,
  };
}

export async function evaluateCreditPolicy(
  financialAnalysis: FinancialAnalysis,
  userId: string,
  sessionId: string
): Promise<AgentResult<PolicyDecision>> {
  const inputSent = {
    financialAnalysis: { ...financialAnalysis, analyzedAt: undefined },
    userId,
    sessionId,
  };
  const { data, error } = await supabase.functions.invoke('evaluate-credit-policy', { body: inputSent });
  if (error) throw new Error(error.message || 'Failed to evaluate credit policy');
  return {
    data: {
      overallStatus: data.overallStatus,
      criteria: data.criteria.map((c: { name: string; status: string; message: string }) => ({
        name: c.name,
        status: c.status as 'pass' | 'exception' | 'fail',
        message: c.message,
      })),
      evaluatedAt: new Date(data.evaluatedAt),
    },
    rawResponse: data.agentResponse || '',
    inputSent,
  };
}

export async function assessRisk(
  assetIds: AssetInfo[],
  financialAnalysis: FinancialAnalysis,
  policyDecision: PolicyDecision,
  userId: string,
  sessionId: string
): Promise<AgentResult<RiskAssessment>> {
  const inputSent = {
    assetIds,
    financialAnalysis: { ...financialAnalysis, analyzedAt: undefined },
    policyDecision: { overallStatus: policyDecision.overallStatus, criteria: policyDecision.criteria },
    userId,
    sessionId,
  };
  let data: any = null;
  let error: any = null;
  try {
    const res = await supabase.functions.invoke('assess-risk', { body: inputSent });
    data = res.data;
    error = res.error;
  } catch (e: any) {
    error = e;
  }

  // Graceful fallback for 504 IDLE_TIMEOUT or any failure from the Lyzr risk agent.
  // The upstream Supabase edge function can exceed the 150s gateway limit; instead of
  // throwing (which produces a blank screen), surface a "timed out" assessment so the
  // user can continue the flow and retry.
  const timedOut =
    !!error ||
    !data ||
    data?.code === 'IDLE_TIMEOUT' ||
    data?.timedOut === true ||
    !data?.riskRating;

  if (timedOut) {
    console.warn('[assessRisk] timeout / error – returning fallback', { error, data });
    return {
      data: {
        riskRating: 'medium',
        riskScore: 0,
        keyFindings: ['Risk assessment timed out. The AI agent took too long to respond.'],
        recommendations: ['Please retry the risk assessment step.'],
        assessedAt: new Date(),
      },
      rawResponse:
        data?.agentResponse ||
        error?.message ||
        'Risk assessment agent timed out (gateway 150s limit reached).',
      inputSent,
    };
  }

  return {
    data: {
      riskRating: data.riskRating as 'low' | 'medium' | 'high',
      riskScore: data.riskScore,
      keyFindings: data.keyFindings,
      recommendations: data.recommendations,
      assessedAt: new Date(data.assessedAt),
    },
    rawResponse: data.agentResponse || '',
    inputSent,
  };
}

export async function makeLoanDecision(
  financialAnalysis: FinancialAnalysis,
  policyDecision: PolicyDecision,
  riskAssessment: RiskAssessment,
  recipientEmail: string,
  userId: string,
  sessionId: string,
  assetIds: AssetInfo[] = []
): Promise<AgentResult<LoanDecision>> {
  const inputSent = {
    financialAnalysis: { ...financialAnalysis, analyzedAt: undefined },
    policyDecision: { overallStatus: policyDecision.overallStatus, criteria: policyDecision.criteria },
    riskAssessment: {
      riskRating: riskAssessment.riskRating,
      riskScore: riskAssessment.riskScore,
      keyFindings: riskAssessment.keyFindings,
      recommendations: riskAssessment.recommendations,
    },
    recipientEmail,
    userId,
    sessionId,
    assetIds,
  };
  const { data, error } = await supabase.functions.invoke('make-loan-decision', { body: inputSent });
  if (error) throw new Error(error.message || 'Failed to make loan decision');
  return {
    data: {
      status: data.status as 'eligible' | 'conditionally-eligible' | 'not-eligible',
      recommendedProduct: data.recommendedProduct,
      maxLoanAmount: data.maxLoanAmount,
      interestRate: data.interestRate,
      nextSteps: data.nextSteps,
      emailSent: data.emailSent,
      decidedAt: new Date(data.decidedAt),
    },
    rawResponse: data.agentResponse || '',
    inputSent,
  };
}
