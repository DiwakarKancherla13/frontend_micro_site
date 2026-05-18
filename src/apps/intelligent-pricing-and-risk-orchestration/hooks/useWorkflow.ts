import { useState, useCallback, useRef } from 'react';
import { WorkflowStatus, WorkflowStartResponse, WorkflowStep, WorkflowFinalResult } from '@/apps/intelligent-pricing-and-risk-orchestration/types/workflow';
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from '@/apps/intelligent-pricing-and-risk-orchestration/lib/supabaseConfig';

interface FileToUpload { name: string; content: string; type: string; }

interface SSEStepEvent {
  step: string;
  status: 'active' | 'completed' | 'failed';
  agent?: string;
  message?: string;
  result?: Record<string, unknown>;
  error?: string;
}

export function useWorkflow() {
  const [status, setStatus] = useState<WorkflowStatus>({
    isRunning: false, currentStep: null, completedSteps: [], failedSteps: [],
    steps: [], finalResult: undefined, error: null,
  });
  const abortControllerRef = useRef<AbortController | null>(null);

  const reset = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setStatus({
      isRunning: false, currentStep: null, completedSteps: [], failedSteps: [],
      steps: [], finalResult: undefined, error: null,
    });
  }, []);

  const fileToBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        resolve(result.split(',')[1]);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const handleSSEEvent = useCallback((event: string, data: unknown) => {
    if (event === 'ping') return;
    switch (event) {
      case 'step': {
        const stepData = data as SSEStepEvent;
        setStatus((prev) => {
          const newSteps = [...prev.steps];
          const existingStepIndex = newSteps.findIndex(s => s.step === stepData.step);
          if (stepData.status === 'active') {
            return { ...prev, currentStep: stepData.message || stepData.agent || stepData.step };
          }
          if (stepData.status === 'completed' || stepData.status === 'failed') {
            const newStep: WorkflowStep = {
              step: stepData.step,
              agent: stepData.agent || stepData.step,
              result: stepData.result || {},
              status: stepData.status,
            };
            if (existingStepIndex >= 0) newSteps[existingStepIndex] = newStep;
            else newSteps.push(newStep);
            return {
              ...prev,
              steps: newSteps,
              currentStep: stepData.status === 'completed' ? `${stepData.agent || stepData.step} completed` : (stepData.message ?? null),
              completedSteps: stepData.status === 'completed'
                ? [...prev.completedSteps.filter(s => s !== stepData.step), stepData.step]
                : prev.completedSteps,
              failedSteps: stepData.status === 'failed'
                ? [...prev.failedSteps.filter(s => s !== stepData.step), stepData.step]
                : prev.failedSteps,
            };
          }
          return prev;
        });
        break;
      }
      case 'providerType': {
        const { providerType } = data as { providerType: 'PARTNER' | 'NON_PARTNER' };
        setStatus((prev) => ({
          ...prev,
          finalResult: {
            ...prev.finalResult,
            providerType,
            riskLevel: prev.finalResult?.riskLevel || 'LOW',
            claimInserted: prev.finalResult?.claimInserted || false,
          },
        }));
        break;
      }
      case 'riskLevel': {
        const { riskLevel } = data as { riskLevel: 'HIGH' | 'LOW' };
        setStatus((prev) => ({
          ...prev,
          finalResult: {
            ...prev.finalResult,
            providerType: prev.finalResult?.providerType || 'NON_PARTNER',
            riskLevel,
            claimInserted: prev.finalResult?.claimInserted || false,
          },
        }));
        break;
      }
      case 'complete': {
        const completeData = data as Record<string, unknown>;
        const finalResult: WorkflowFinalResult = {
          providerType: (completeData.providerType as 'PARTNER' | 'NON_PARTNER') || 'NON_PARTNER',
          riskLevel: (completeData.riskLevel as 'HIGH' | 'LOW') || 'LOW',
          claimInserted: completeData.claimInserted === true,
          invoiceUpdated: completeData.invoiceUpdated === true,
          invoiceStatus: completeData.invoiceStatus as 'Approved' | 'Rejected' | undefined,
          validationFailed: completeData.validationFailed === true,
          validationResult: completeData.validationResult as Record<string, unknown> | undefined,
        };
        setStatus((prev) => ({
          ...prev, isRunning: false, currentStep: null, finalResult,
          error: (completeData.error as string) || null,
        }));
        break;
      }
      case 'error': {
        const { message } = data as { message: string };
        setStatus((prev) => ({ ...prev, isRunning: false, currentStep: null, error: message }));
        break;
      }
    }
  }, []);

  const startWorkflow = useCallback(async (files: File[]): Promise<WorkflowStartResponse> => {
    reset();
    setStatus((prev) => ({ ...prev, isRunning: true, currentStep: 'Preparing files...' }));
    try {
      const filesToUpload: FileToUpload[] = await Promise.all(
        files.map(async (file) => ({
          name: file.name,
          content: await fileToBase64(file),
          type: file.type,
        }))
      );
      abortControllerRef.current = new AbortController();
      const response = await fetch(`${SUPABASE_URL}/functions/v1/lyzr-workflow`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
          'apikey': SUPABASE_PUBLISHABLE_KEY,
        },
        body: JSON.stringify({ action: 'upload-and-run', files: filesToUpload }),
        signal: abortControllerRef.current.signal,
      });
      if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
      const contentType = response.headers.get('content-type');
      if (contentType?.includes('text/event-stream')) {
        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        if (!reader) throw new Error('No response body');
        let buffer = '';
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const events = buffer.split('\n\n');
          buffer = events.pop() || '';
          for (const eventBlock of events) {
            if (!eventBlock.trim()) continue;
            const lines = eventBlock.split('\n');
            let eventType = '', eventData = '';
            for (const line of lines) {
              if (line.startsWith('event: ')) eventType = line.slice(7).trim();
              else if (line.startsWith('data: ')) eventData = line.slice(6);
            }
            if (eventType && eventData) {
              try { handleSSEEvent(eventType, JSON.parse(eventData)); }
              catch (e) { console.error('SSE parse error', e); }
            }
          }
        }
        return { success: true };
      } else {
        const data = await response.json();
        if (!data.success) {
          setStatus((prev) => ({
            ...prev, isRunning: false, currentStep: null,
            steps: data.steps || [],
            completedSteps: data.steps?.filter((s: WorkflowStep) => s.status === 'completed').map((s: WorkflowStep) => s.step) || [],
            failedSteps: data.steps?.filter((s: WorkflowStep) => s.status === 'failed').map((s: WorkflowStep) => s.step) || [],
            error: data.error || 'Workflow failed',
          }));
          return { success: false, error: data.error };
        }
        setStatus((prev) => ({
          ...prev, isRunning: false, currentStep: null,
          steps: data.steps,
          completedSteps: data.steps.filter((s: WorkflowStep) => s.status === 'completed').map((s: WorkflowStep) => s.step),
          failedSteps: data.steps.filter((s: WorkflowStep) => s.status === 'failed').map((s: WorkflowStep) => s.step),
          finalResult: data.finalResult, error: null,
        }));
        return { success: true };
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return { success: false, error: 'Workflow cancelled' };
      const errorMessage = err instanceof Error ? err.message : 'Failed to start workflow';
      setStatus((prev) => ({ ...prev, isRunning: false, currentStep: null, error: errorMessage }));
      return { success: false, error: errorMessage };
    }
  }, [reset, handleSSEEvent]);

  return { status, startWorkflow, reset };
}
