// Lyzr API service using Lovable Cloud edge function
import { OCRResult } from '@/apps/loan-servicing/types/loan';

import { SUPABASE_URL_CONST as SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY_CONST as SUPABASE_ANON_KEY } from "@/apps/loan-servicing/integrations/supabase/client";

export const lyzrEdgeApi = {
  // Upload document to Lyzr via edge function
  async uploadDocument(file: File): Promise<{ asset_id: string }> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(
      `${SUPABASE_URL}/functions/v1/lyzr-ocr?action=upload`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
          'apikey': SUPABASE_ANON_KEY,
        },
        body: formData,
      }
    );

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Upload failed' }));
      throw new Error(error.error || `Upload failed: ${response.status}`);
    }

    const data = await response.json();
    
    if (data.error) {
      throw new Error(data.error);
    }

    return data;
  },

  // Invoke OCR agent via edge function
  async invokeOCRAgent(assetId: string, sessionId: string): Promise<OCRResult> {
    // Retry on transient timeouts (504) — Lyzr agent can be slow to warm up
    const MAX_ATTEMPTS = 3;
    let response: Response | null = null;
    let lastErr = '';

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      response = await fetch(
        `${SUPABASE_URL}/functions/v1/lyzr-ocr?action=ocr`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
            'apikey': SUPABASE_ANON_KEY,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ assetId, sessionId }),
        }
      );

      if (response.ok) break;

      // Only retry on gateway/idle timeouts
      if (response.status === 504 || response.status === 408) {
        lastErr = `OCR timed out (attempt ${attempt}/${MAX_ATTEMPTS})`;
        console.warn(lastErr);
        if (attempt < MAX_ATTEMPTS) continue;
      }

      const error = await response.json().catch(() => ({ error: lastErr || 'OCR failed' }));
      throw new Error(error.error || `OCR failed: ${response.status}`);
    }

    if (!response) throw new Error('OCR failed: no response');
    const data = await response.json();

    if (data.error) {
      throw new Error(data.error);
    }

    return data as OCRResult;
  },

  // Generate a unique session ID
  generateSessionId(): string {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 15);
    return `${timestamp}-${random}`;
  },
};

export default lyzrEdgeApi;
