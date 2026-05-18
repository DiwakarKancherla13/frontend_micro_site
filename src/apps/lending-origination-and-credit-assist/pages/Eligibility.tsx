import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/apps/lending-origination-and-credit-assist/contexts/AuthContext';
import { useLoanApplication, UploadedDocument } from '@/apps/lending-origination-and-credit-assist/contexts/LoanApplicationContext';
import { Logo } from '@/apps/lending-origination-and-credit-assist/components/Logo';
import { Stepper } from '@/apps/lending-origination-and-credit-assist/components/Stepper';
import { DocumentUpload } from '@/apps/lending-origination-and-credit-assist/components/DocumentUpload';
import { TestCaseSelector } from '@/apps/lending-origination-and-credit-assist/components/TestCaseSelector';
import { DebugPanel } from '@/apps/lending-origination-and-credit-assist/components/DebugPanel';
import { Button } from '@/apps/lending-origination-and-credit-assist/components/ui/button';
import { HowItWorksButton } from '@/apps/lending-origination-and-credit-assist/components/HowItWorksButton';
import {
  validateDocumentsWithLyzr,
  generateSessionId,
  analyzeFinancials,
  evaluateCreditPolicy,
  assessRisk,
  makeLoanDecision,
} from '@/apps/lending-origination-and-credit-assist/services/lyzrAgents';
import {
  ArrowLeft, ArrowRight, LogOut, Loader2, CheckCircle2, AlertCircle, XCircle,
  DollarSign, Percent, Mail, TrendingUp, FileText, RefreshCw,
} from 'lucide-react';
import { cn } from '@/apps/lending-origination-and-credit-assist/lib/utils';

const BASE = '/lending-origination-and-credit-assist';

const STEP_LABELS = ['Document Upload', 'Financial Analysis', 'Policy Check', 'Risk Review', 'Final Decision'];
const AGENT_NAMES = [
  'Document Intake & Validation Agent',
  'Financial Spreading Agent',
  'Credit Policy Agent',
  'Risk & Intelligence Agent',
  'Loan Decision Agent',
];

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
}
function maskValue(value: number): string {
  const f = formatCurrency(value);
  return f.slice(0, 2) + '***' + f.slice(-3);
}

export default function Eligibility() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const {
    state, setDocuments, setAssetIds, setFinancialAnalysis, setPolicyDecision,
    setRiskAssessment, setLoanDecision, updateStepStatus, goToStep, resetApplication, addDebugLog,
  } = useLoanApplication();

  const [localFiles, setLocalFiles] = useState<UploadedDocument[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [stepError, setStepError] = useState<string | null>(null);
  const sessionId = useMemo(() => generateSessionId(), []);

  const currentStep = state.currentStep;
  const currentStatus = state.steps[currentStep]?.status;

  const handleLogout = () => { logout(); navigate(`${BASE}/`); };
  const handleBack = () => {
    if (currentStep > 0) goToStep(currentStep - 1);
    else navigate(`${BASE}/dashboard`);
  };

  const handleFilesChange = (files: { id: string; name: string; type: string; file: File }[]) => {
    setLocalFiles(files.map(f => ({ ...f, uploadedAt: new Date() })));
  };

  const processStep = async () => {
    setIsProcessing(true);
    setStepError(null);
    updateStepStatus(currentStep, 'in-progress');
    try {
      const userId = user?.email || 'anonymous';
      switch (currentStep) {
        case 0: {
          setDocuments(localFiles);
          const preloaded = state.assetIds && state.assetIds.length > 0 ? state.assetIds : null;
          const result = preloaded
            ? { data: { valid: true, message: `Reusing ${preloaded.length} cached Lyzr asset IDs`, assetIds: preloaded }, rawResponse: 'Skipped upload — using cached asset IDs.', inputSent: { cachedAssetIds: preloaded } }
            : await validateDocumentsWithLyzr(localFiles, userId, sessionId);
          if (result.data.assetIds?.length) setAssetIds(result.data.assetIds);
          addDebugLog({ step: 0, agentName: AGENT_NAMES[0], timestamp: new Date(), input: result.inputSent, rawResponse: result.rawResponse, parsedOutput: result.data });
          if (!result.data.valid) throw new Error(result.data.message);
          updateStepStatus(0, 'completed');
          goToStep(1);
          break;
        }
        case 1: {
          if (!state.assetIds?.length) throw new Error('No asset IDs available. Please re-upload documents.');
          const result = await analyzeFinancials(state.assetIds, userId, sessionId);
          addDebugLog({ step: 1, agentName: AGENT_NAMES[1], timestamp: new Date(), input: result.inputSent, rawResponse: result.rawResponse, parsedOutput: result.data });
          setFinancialAnalysis(result.data);
          updateStepStatus(1, 'completed');
          goToStep(2);
          break;
        }
        case 2: {
          if (!state.financialAnalysis) throw new Error('Missing financial analysis');
          const result = await evaluateCreditPolicy(state.financialAnalysis, userId, sessionId);
          addDebugLog({ step: 2, agentName: AGENT_NAMES[2], timestamp: new Date(), input: result.inputSent, rawResponse: result.rawResponse, parsedOutput: result.data });
          setPolicyDecision(result.data);
          updateStepStatus(2, 'completed');
          goToStep(3);
          break;
        }
        case 3: {
          if (!state.financialAnalysis || !state.policyDecision) throw new Error('Missing required data');
          if (!state.assetIds?.length) throw new Error('No asset IDs available.');
          const result = await assessRisk(state.assetIds, state.financialAnalysis, state.policyDecision, userId, sessionId);
          addDebugLog({ step: 3, agentName: AGENT_NAMES[3], timestamp: new Date(), input: result.inputSent, rawResponse: result.rawResponse, parsedOutput: result.data });
          setRiskAssessment(result.data);
          updateStepStatus(3, 'completed');
          goToStep(4);
          break;
        }
        case 4: {
          if (!state.financialAnalysis || !state.policyDecision || !state.riskAssessment || !user) throw new Error('Missing required data');
          const result = await makeLoanDecision(state.financialAnalysis, state.policyDecision, state.riskAssessment, user.email, userId, sessionId, state.assetIds || []);
          addDebugLog({ step: 4, agentName: AGENT_NAMES[4], timestamp: new Date(), input: result.inputSent, rawResponse: result.rawResponse, parsedOutput: result.data });
          setLoanDecision(result.data);
          updateStepStatus(4, 'completed');
          break;
        }
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'An error occurred';
      setStepError(message);
      updateStepStatus(currentStep, 'error', message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRetry = () => { setStepError(null); processStep(); };
  const handleStartNew = () => { resetApplication(); setLocalFiles([]); navigate(`${BASE}/dashboard`); };

  useEffect(() => {
    if (currentStep > 0 && currentStep <= 4 && currentStatus === 'pending' && !isProcessing) {
      processStep();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep, currentStatus]);

  const canProceed = () => {
    if (currentStep === 0) return localFiles.length >= 4;
    return currentStatus === 'completed';
  };

  const stepperSteps = STEP_LABELS.map((label, index) => ({
    label, status: state.steps[index].status, completedAt: state.steps[index].completedAt,
  }));

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <Logo />
          <div className="flex items-center gap-3">
            <HowItWorksButton />
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-foreground">{user?.name}</p>
              <p className="text-xs text-muted-foreground">{user?.email}</p>
            </div>
            <Button variant="ghost" size="icon" onClick={handleLogout}>
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8 max-w-5xl">
        <Button variant="ghost" onClick={handleBack} className="mb-6">
          <ArrowLeft className="h-4 w-4 mr-2" /> Back
        </Button>

        <div className="banking-card-elevated p-6 mb-8">
          <Stepper steps={stepperSteps} currentStep={currentStep} />
        </div>

        <div className="banking-card-elevated p-8 animate-fade-in">
          {currentStep === 0 && (
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Upload Your Documents</h2>
              <p className="text-muted-foreground mb-6">Please upload the required financial documents to begin the eligibility assessment.</p>

              <TestCaseSelector
                userId={user?.email || 'anonymous'}
                sessionId={sessionId}
                onLoaded={(docs, assetIds) => { setLocalFiles(docs); setDocuments(docs); setAssetIds(assetIds); }}
              />

              <DocumentUpload onFilesChange={handleFilesChange} uploadedFiles={localFiles} />

              {stepError && (
                <div className="mt-6 p-4 bg-destructive/10 border border-destructive/20 rounded-lg flex items-start gap-3">
                  <XCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-destructive">{stepError}</p>
                    <Button variant="outline" size="sm" onClick={handleRetry} className="mt-2">
                      <RefreshCw className="h-4 w-4 mr-2" /> Retry
                    </Button>
                  </div>
                </div>
              )}

              <div className="mt-8 flex justify-end">
                <Button variant="banking" size="lg" onClick={processStep} disabled={!canProceed() || isProcessing}>
                  {isProcessing ? (<><Loader2 className="h-5 w-5 animate-spin" /> Validating...</>) : (<>Continue <ArrowRight className="h-5 w-5" /></>)}
                </Button>
              </div>
            </div>
          )}

          {currentStep === 1 && (
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Financial Analysis</h2>
              <p className="text-muted-foreground mb-6">Analyzing your financial documents to extract key metrics.</p>
              {currentStatus === 'in-progress' && (
                <div className="flex flex-col items-center py-12">
                  <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
                  <p className="text-lg font-medium text-foreground">Analyzing financials...</p>
                  <p className="text-sm text-muted-foreground">This may take a moment</p>
                </div>
              )}
              {currentStatus === 'completed' && state.financialAnalysis && (
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2 mb-2"><TrendingUp className="h-5 w-5 text-primary" /><span className="text-sm font-medium text-muted-foreground">Total Assets</span></div>
                    <p className="text-xl font-bold text-foreground">{maskValue(state.financialAnalysis.totalAssets)}</p>
                  </div>
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2 mb-2"><FileText className="h-5 w-5 text-primary" /><span className="text-sm font-medium text-muted-foreground">Total Liabilities</span></div>
                    <p className="text-xl font-bold text-foreground">{maskValue(state.financialAnalysis.totalLiabilities)}</p>
                  </div>
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2 mb-2"><DollarSign className="h-5 w-5 text-success" /><span className="text-sm font-medium text-muted-foreground">Net Income</span></div>
                    <p className="text-xl font-bold text-foreground">{maskValue(state.financialAnalysis.netIncome)}</p>
                  </div>
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2 mb-2"><Percent className="h-5 w-5 text-info" /><span className="text-sm font-medium text-muted-foreground">Revenue Growth</span></div>
                    <p className="text-xl font-bold text-foreground">{state.financialAnalysis.revenueGrowth.toFixed(1)}%</p>
                  </div>
                </div>
              )}
              {stepError && (
                <div className="mt-6 p-4 bg-destructive/10 border border-destructive/20 rounded-lg flex items-start gap-3">
                  <XCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-destructive">{stepError}</p>
                    <Button variant="outline" size="sm" onClick={handleRetry} className="mt-2"><RefreshCw className="h-4 w-4 mr-2" /> Retry</Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {currentStep === 2 && (
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Credit Policy Evaluation</h2>
              <p className="text-muted-foreground mb-6">Checking your application against lending policies.</p>
              {currentStatus === 'in-progress' && (
                <div className="flex flex-col items-center py-12">
                  <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
                  <p className="text-lg font-medium text-foreground">Evaluating policies...</p>
                </div>
              )}
              {currentStatus === 'completed' && state.policyDecision && (
                <div>
                  <div className={cn("p-4 rounded-lg mb-6 flex items-center gap-3",
                    state.policyDecision.overallStatus === 'pass' && "bg-success/10",
                    state.policyDecision.overallStatus === 'exception' && "bg-warning/10",
                    state.policyDecision.overallStatus === 'fail' && "bg-destructive/10")}>
                    {state.policyDecision.overallStatus === 'pass' && <CheckCircle2 className="h-6 w-6 text-success" />}
                    {state.policyDecision.overallStatus === 'exception' && <AlertCircle className="h-6 w-6 text-warning" />}
                    {state.policyDecision.overallStatus === 'fail' && <XCircle className="h-6 w-6 text-destructive" />}
                    <span className="font-semibold capitalize text-foreground">Overall: {state.policyDecision.overallStatus}</span>
                  </div>
                  <div className="space-y-3">
                    {state.policyDecision.criteria.map((c, i) => (
                      <div key={i} className={cn("p-4 rounded-lg border flex items-center justify-between",
                        c.status === 'pass' && "border-success/30 bg-success/5",
                        c.status === 'exception' && "border-warning/30 bg-warning/5",
                        c.status === 'fail' && "border-destructive/30 bg-destructive/5")}>
                        <div className="flex items-center gap-3">
                          {c.status === 'pass' && <CheckCircle2 className="h-5 w-5 text-success" />}
                          {c.status === 'exception' && <AlertCircle className="h-5 w-5 text-warning" />}
                          {c.status === 'fail' && <XCircle className="h-5 w-5 text-destructive" />}
                          <span className="font-medium text-foreground">{c.name}</span>
                        </div>
                        <span className="text-sm text-muted-foreground">{c.message}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {stepError && (
                <div className="mt-6 p-4 bg-destructive/10 border border-destructive/20 rounded-lg flex items-start gap-3">
                  <XCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-destructive">{stepError}</p>
                    <Button variant="outline" size="sm" onClick={handleRetry} className="mt-2"><RefreshCw className="h-4 w-4 mr-2" /> Retry</Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {currentStep === 3 && (
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Risk & Intelligence Review</h2>
              <p className="text-muted-foreground mb-6">Comprehensive risk analysis based on your financial profile.</p>
              {currentStatus === 'in-progress' && (
                <div className="flex flex-col items-center py-12">
                  <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
                  <p className="text-lg font-medium text-foreground">Assessing risk...</p>
                </div>
              )}
              {currentStatus === 'completed' && state.riskAssessment && (
                <div>
                  <div className="flex items-center gap-6 mb-8">
                    <div className={cn("h-24 w-24 rounded-full flex items-center justify-center text-2xl font-bold",
                      state.riskAssessment.riskRating === 'low' && "bg-success/10 text-success",
                      state.riskAssessment.riskRating === 'medium' && "bg-warning/10 text-warning",
                      state.riskAssessment.riskRating === 'high' && "bg-destructive/10 text-destructive")}>
                      {state.riskAssessment.riskScore}
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Risk Rating</p>
                      <p className={cn("text-2xl font-bold capitalize",
                        state.riskAssessment.riskRating === 'low' && "text-success",
                        state.riskAssessment.riskRating === 'medium' && "text-warning",
                        state.riskAssessment.riskRating === 'high' && "text-destructive")}>
                        {state.riskAssessment.riskRating} Risk
                      </p>
                    </div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="banking-card p-4">
                      <h4 className="font-semibold text-foreground mb-3">Key Findings</h4>
                      <ul className="space-y-2">
                        {state.riskAssessment.keyFindings.map((f, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm">
                            <CheckCircle2 className="h-4 w-4 text-success flex-shrink-0 mt-0.5" />
                            <span className="text-muted-foreground">{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="banking-card p-4">
                      <h4 className="font-semibold text-foreground mb-3">Recommendations</h4>
                      <ul className="space-y-2">
                        {state.riskAssessment.recommendations.map((r, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm">
                            <ArrowRight className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                            <span className="text-muted-foreground">{r}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
              {stepError && (
                <div className="mt-6 p-4 bg-destructive/10 border border-destructive/20 rounded-lg flex items-start gap-3">
                  <XCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-destructive">{stepError}</p>
                    <Button variant="outline" size="sm" onClick={handleRetry} className="mt-2"><RefreshCw className="h-4 w-4 mr-2" /> Retry</Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {currentStep === 4 && (
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Eligibility Decision</h2>
              <p className="text-muted-foreground mb-6">Your final loan eligibility determination.</p>
              {currentStatus === 'in-progress' && (
                <div className="flex flex-col items-center py-12">
                  <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
                  <p className="text-lg font-medium text-foreground">Making final decision...</p>
                </div>
              )}
              {currentStatus === 'completed' && state.loanDecision && (
                <div className="text-center">
                  <div className={cn("inline-flex items-center gap-3 px-6 py-4 rounded-xl mb-8",
                    state.loanDecision.status === 'eligible' && "bg-success/10",
                    state.loanDecision.status === 'conditionally-eligible' && "bg-warning/10",
                    state.loanDecision.status === 'not-eligible' && "bg-destructive/10")}>
                    {state.loanDecision.status === 'eligible' && <CheckCircle2 className="h-10 w-10 text-success" />}
                    {state.loanDecision.status === 'conditionally-eligible' && <AlertCircle className="h-10 w-10 text-warning" />}
                    {state.loanDecision.status === 'not-eligible' && <XCircle className="h-10 w-10 text-destructive" />}
                    <span className={cn("text-2xl font-bold capitalize",
                      state.loanDecision.status === 'eligible' && "text-success",
                      state.loanDecision.status === 'conditionally-eligible' && "text-warning",
                      state.loanDecision.status === 'not-eligible' && "text-destructive")}>
                      {state.loanDecision.status.replace('-', ' ')}
                    </span>
                  </div>
                  {state.loanDecision.status !== 'not-eligible' && (
                    <div className="grid md:grid-cols-3 gap-4 mb-8">
                      <div className="banking-card p-4">
                        <p className="text-sm text-muted-foreground mb-1">Recommended Product</p>
                        <p className="font-semibold text-foreground">{state.loanDecision.recommendedProduct}</p>
                      </div>
                      <div className="banking-card p-4">
                        <p className="text-sm text-muted-foreground mb-1">Max Loan Amount</p>
                        <p className="font-semibold text-foreground">{formatCurrency(state.loanDecision.maxLoanAmount)}</p>
                      </div>
                      <div className="banking-card p-4">
                        <p className="text-sm text-muted-foreground mb-1">Interest Rate</p>
                        <p className="font-semibold text-foreground">{state.loanDecision.interestRate}% APR</p>
                      </div>
                    </div>
                  )}
                  <div className="banking-card p-6 text-left mb-8">
                    <h4 className="font-semibold text-foreground mb-4">Next Steps</h4>
                    <ul className="space-y-3">
                      {state.loanDecision.nextSteps.map((step, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <span className="h-6 w-6 rounded-full gradient-primary text-primary-foreground text-xs flex items-center justify-center flex-shrink-0">{i + 1}</span>
                          <span className="text-muted-foreground">{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  {state.loanDecision.emailSent && (
                    <div className="flex items-center justify-center gap-2 p-4 bg-success/10 rounded-lg mb-8">
                      <Mail className="h-5 w-5 text-success" />
                      <span className="text-success font-medium">Eligibility details sent to {user?.email}</span>
                    </div>
                  )}
                  <Button variant="banking" size="lg" onClick={handleStartNew}>Start New Application</Button>
                </div>
              )}
              {stepError && (
                <div className="mt-6 p-4 bg-destructive/10 border border-destructive/20 rounded-lg flex items-start gap-3">
                  <XCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-destructive">{stepError}</p>
                    <Button variant="outline" size="sm" onClick={handleRetry} className="mt-2"><RefreshCw className="h-4 w-4 mr-2" /> Retry</Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <DebugPanel logs={state.debugLogs} />
    </div>
  );
}
