import { CheckCircle, XCircle, Loader2, AlertTriangle, ShieldAlert, FileWarning } from 'lucide-react';
import { WorkflowStatus, STEP_NAMES, AGENT_DISPLAY_NAMES, WorkflowStep } from '@/apps/intelligent-pricing-and-risk-orchestration/types/workflow';
import { cn } from '@/apps/intelligent-pricing-and-risk-orchestration/lib/utils';
import { Alert, AlertDescription, AlertTitle } from '@/apps/intelligent-pricing-and-risk-orchestration/components/ui/alert';

interface WorkflowProgressProps { status: WorkflowStatus; }

const FRAUD_KEYWORDS = ['fraud', 'fraudulent', 'fake', 'forged', 'tampered', 'manipulated', 'falsified'];
const INVALID_KEYWORDS = ['validation failed', 'failed validation', 'invalid document', 'expired document', 'document mismatch', 'cannot be verified', 'not verified', 'unverified claim', 'rejected claim', 'declined claim'];
const HIGH_RISK_KEYWORDS = ['high risk', 'high-risk', 'flagged for review', 'requires manual review'];

type AlertType = 'fraud' | 'invalid' | 'high_risk' | null;

const MESSAGE_FIELDS = [
  'message', 'reason', 'explanation', 'detail', 'details', 'output', 'result',
  'response', 'analysis', 'text', 'content', 'description', 'error', 'status_message',
  'validation_message', 'validation_result', 'validation_status', 'agent_response',
  'llm_response', 'llm_output', 'agent_output', 'feedback', 'comment', 'note'
];

function deepSearchForMessages(obj: unknown, depth = 0): string[] {
  const messages: string[] = [];
  if (depth > 5) return messages;
  if (typeof obj === 'string' && obj.length > 10) { messages.push(obj); return messages; }
  if (Array.isArray(obj)) {
    for (const item of obj) messages.push(...deepSearchForMessages(item, depth + 1));
  }
  if (obj && typeof obj === 'object') {
    for (const field of MESSAGE_FIELDS) {
      const value = (obj as Record<string, unknown>)[field];
      if (typeof value === 'string' && value.length > 10) messages.push(value);
      else if (value && typeof value === 'object') messages.push(...deepSearchForMessages(value, depth + 1));
    }
    for (const key of Object.keys(obj as Record<string, unknown>)) {
      if (!MESSAGE_FIELDS.includes(key)) {
        messages.push(...deepSearchForMessages((obj as Record<string, unknown>)[key], depth + 1));
      }
    }
  }
  return messages;
}

function extractLLMReason(steps: WorkflowStep[]): string | null {
  const allMessages: string[] = [];
  for (const step of steps) allMessages.push(...deepSearchForMessages(step.result));
  const messagesWithKeywords = allMessages.filter(msg => {
    const m = msg.toLowerCase();
    return INVALID_KEYWORDS.some(k => m.includes(k)) || FRAUD_KEYWORDS.some(k => m.includes(k)) || HIGH_RISK_KEYWORDS.some(k => m.includes(k));
  }).sort((a, b) => b.length - a.length);
  if (messagesWithKeywords.length > 0) {
    const best = messagesWithKeywords[0];
    return best.length > 500 ? best.substring(0, 500) + '...' : best;
  }
  return null;
}

function containsKeywords(text: string, keywords: string[]): boolean {
  const t = text.toLowerCase();
  return keywords.some(k => t.includes(k));
}

function extractValidationReason(validationResult?: Record<string, unknown>): string | null {
  if (!validationResult) return null;
  const reasonFields = ['reason', 'message', 'error', 'validation_message', 'feedback', 'details', 'explanation'];
  for (const field of reasonFields) {
    const v = validationResult[field];
    if (typeof v === 'string' && v.length > 5) return v;
  }
  const validationResults = validationResult.validation_results as Record<string, boolean> | undefined;
  if (validationResults) {
    const failed = Object.entries(validationResults).filter(([_, p]) => p === false).map(([c]) => c.replace(/^is_/, '').replace(/_/g, ' '));
    if (failed.length > 0) return `Validation failed for: ${failed.join(', ')}`;
  }
  const j = JSON.stringify(validationResult);
  if (j.length > 10 && j.length < 500) return j;
  return null;
}

function detectAlertType(steps: WorkflowStep[], error: string | null, finalResult?: { riskLevel?: string; claimInserted?: boolean; validationFailed?: boolean; validationResult?: Record<string, unknown> }): { type: AlertType; message: string; llmReason: string | null } {
  const llmReason = extractLLMReason(steps);
  if (finalResult?.claimInserted === true) return { type: null, message: '', llmReason: null };
  if (finalResult?.validationFailed === true) {
    const r = extractValidationReason(finalResult.validationResult);
    const display = r || llmReason || 'Document validation failed.';
    return { type: 'invalid', message: display, llmReason: display };
  }
  if (error) {
    const e = error.toLowerCase();
    if (containsKeywords(e, FRAUD_KEYWORDS)) return { type: 'fraud', message: error, llmReason };
    if (containsKeywords(e, INVALID_KEYWORDS)) return { type: 'invalid', message: error, llmReason };
  }
  const stepsString = JSON.stringify(steps).toLowerCase();
  if (containsKeywords(stepsString, FRAUD_KEYWORDS)) {
    return { type: 'fraud', message: llmReason || 'Potential fraudulent activity detected.', llmReason };
  }
  if (finalResult?.riskLevel === 'HIGH') {
    return { type: 'high_risk', message: llmReason || 'Claim flagged as high-risk.', llmReason };
  }
  return { type: null, message: '', llmReason: null };
}

export function WorkflowProgress({ status }: WorkflowProgressProps) {
  const { steps, isRunning, currentStep, error, finalResult, completedSteps, failedSteps } = status;
  const alertInfo = !isRunning ? detectAlertType(steps, error, finalResult ? { ...finalResult, validationResult: finalResult.validationResult } : undefined) : { type: null, message: '', llmReason: null };

  if (!isRunning && steps.length === 0 && !error) return null;

  return (
    <div className="space-y-4">
      {alertInfo.type === 'fraud' && (
        <Alert variant="destructive">
          <ShieldAlert className="h-5 w-5" />
          <AlertTitle>Submission Stopped - Suspicious Activity Detected</AlertTitle>
          <AlertDescription>{alertInfo.llmReason || alertInfo.message}</AlertDescription>
        </Alert>
      )}
      {alertInfo.type === 'invalid' && (
        <Alert variant="destructive">
          <FileWarning className="h-5 w-5" />
          <AlertTitle>Submission Stopped - Invalid Documents</AlertTitle>
          <AlertDescription>{alertInfo.llmReason || alertInfo.message}</AlertDescription>
        </Alert>
      )}
      {alertInfo.type === 'high_risk' && (
        <Alert>
          <AlertTriangle className="h-5 w-5" />
          <AlertTitle>Additional Review Required</AlertTitle>
          <AlertDescription>{alertInfo.llmReason || alertInfo.message}</AlertDescription>
        </Alert>
      )}

      <div className="card-elevated p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-lg">Processing Progress</h3>
          {isRunning && (
            <div className="flex items-center gap-2 text-sm text-primary">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{currentStep}</span>
            </div>
          )}
          {!isRunning && completedSteps.length > 0 && !error && !alertInfo.type && (
            <div className="flex items-center gap-2 text-sm text-success">
              <CheckCircle className="w-4 h-4" />
              <span>Completed Successfully</span>
            </div>
          )}
          {(error || alertInfo.type === 'fraud' || alertInfo.type === 'invalid') && (
            <div className="flex items-center gap-2 text-sm text-destructive">
              <XCircle className="w-4 h-4" />
              <span>Stopped</span>
            </div>
          )}
        </div>
        {error && !alertInfo.type && (
          <div className="p-3 bg-destructive/10 text-destructive rounded-lg text-sm">{error}</div>
        )}
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {steps.map((step, index) => {
            const displayName = AGENT_DISPLAY_NAMES[step.agent] || STEP_NAMES[step.step] || step.agent;
            return (
              <div key={`${step.step}-${index}`} className={cn('flex items-center gap-3 p-2 rounded-lg',
                step.status === 'completed' && 'bg-success/10',
                step.status === 'failed' && 'bg-destructive/10')}>
                {step.status === 'completed' && <CheckCircle className="w-4 h-4 text-success flex-shrink-0" />}
                {step.status === 'failed' && <XCircle className="w-4 h-4 text-destructive flex-shrink-0" />}
                <span className={cn('text-sm',
                  step.status === 'completed' && 'text-success',
                  step.status === 'failed' && 'text-destructive')}>
                  {displayName}
                </span>
              </div>
            );
          })}
        </div>
        {!isRunning && finalResult && (
          <div className="pt-4 border-t border-border">
            <h4 className="text-sm font-medium mb-2">Results Summary</h4>
            <div className="text-sm text-muted-foreground space-y-1">
              <p>• Provider Type: <span className="font-medium">{finalResult.providerType}</span></p>
              <p>• Risk Level: <span className="font-medium">{finalResult.riskLevel}</span></p>
              <p>• Claim Inserted: <span className="font-medium">{finalResult.claimInserted ? 'Yes' : 'No'}</span></p>
              {finalResult.invoiceUpdated !== undefined && (
                <p>• Invoice Status: <span className="font-medium">{finalResult.invoiceStatus}</span></p>
              )}
            </div>
          </div>
        )}
        {!isRunning && !finalResult && steps.length > 0 && (
          <div className="pt-4 border-t border-border">
            <h4 className="text-sm font-medium mb-2">Results Summary</h4>
            <div className="text-sm text-muted-foreground space-y-1">
              <p>• {completedSteps.length} steps completed</p>
              {failedSteps.length > 0 && <p className="text-destructive">• {failedSteps.length} steps failed</p>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
