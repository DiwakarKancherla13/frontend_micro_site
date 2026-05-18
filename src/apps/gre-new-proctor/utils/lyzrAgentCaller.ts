import { supabase } from '@/apps/gre-new-proctor/integrations/supabase/client';

const stepToEdgeFunction: Record<number, string> = {
  2: 'id-verification',
  3: 'physical-items-check',
  4: 'digital-device-check',
  5: 'environment-scan',
  6: 'room-scan',
  7: 'desk-check',
  8: 'mobile-check',
  9: 'ear-check',
  10: 'arm-check',
};

export interface LyzrAgentResponse {
  success: boolean;
  response: string;
  passed: boolean;
  rawData?: any;
  error?: string;
}

export interface AgentCallOptions {
  expectedName?: string;
  email?: string;
}

export async function callLyzrAgent(
  stepNumber: number,
  imageData: string,
  options?: AgentCallOptions
): Promise<LyzrAgentResponse> {
  const functionName = stepToEdgeFunction[stepNumber];
  if (!functionName) {
    return { success: false, response: `No AI agent configured for step ${stepNumber}`, passed: false, error: 'No agent configured' };
  }

  try {
    const body: Record<string, any> = { imageData };
    if (stepNumber === 2) {
      if (!options?.expectedName) {
        return { success: false, response: 'User name is required for ID verification', passed: false, error: 'Missing expectedName' };
      }
      body.expectedName = options.expectedName;
    }

    const { data, error } = await supabase.functions.invoke(functionName, { body });
    if (error) {
      return { success: false, response: `AI analysis failed: ${error.message}`, passed: false, error: error.message };
    }

    let agentResponse = '';
    let passed = false;
    if (stepNumber === 2) {
      const verified = data?.success && data?.nameMatch;
      agentResponse = `ID Verification: ${data?.verificationStatus || 'UNKNOWN'}\n` +
        `Extracted Name: ${data?.extractedName || 'Not readable'}\n` +
        `Expected Name: ${data?.expectedName || 'N/A'}\n` +
        `Name Match: ${data?.nameMatch ? 'Yes' : 'No'}\n` +
        `Image Quality: ${data?.imageQuality || 'Unknown'}\n` +
        (data?.reason ? `Reason: ${data.reason}` : '');
      passed = verified;
    } else {
      agentResponse = data?.data?.response || data?.message || data?.response || 'Analysis complete';
      passed = true;
    }

    return { success: data?.success ?? true, response: agentResponse, passed, rawData: data };
  } catch (err) {
    return {
      success: false,
      response: `AI analysis error: ${err instanceof Error ? err.message : 'Unknown error'}`,
      passed: false,
      error: err instanceof Error ? err.message : 'Unknown error',
    };
  }
}

async function callEnvironmentScanAgent(frames: string[], _email?: string): Promise<LyzrAgentResponse> {
  try {
    const { data, error } = await supabase.functions.invoke('environment-scan', { body: { frames } });
    if (error) {
      return { success: false, response: `Environment scan failed: ${error.message}`, passed: false, error: error.message };
    }
    return {
      success: data?.success ?? false,
      response: data?.response || 'Environment scan complete',
      passed: data?.passed ?? false,
      rawData: data,
    };
  } catch (err) {
    return {
      success: false,
      response: `Environment scan error: ${err instanceof Error ? err.message : 'Unknown error'}`,
      passed: false,
      error: err instanceof Error ? err.message : 'Unknown error',
    };
  }
}

export async function callLyzrAgentForVideo(
  stepNumber: number,
  frames: string[],
  options?: AgentCallOptions
): Promise<LyzrAgentResponse> {
  if (frames.length === 0) {
    return { success: false, response: 'No frames provided for analysis', passed: false, error: 'No frames' };
  }
  if (stepNumber === 5) return callEnvironmentScanAgent(frames, options?.email);
  return callLyzrAgent(stepNumber, frames[0], options);
}
