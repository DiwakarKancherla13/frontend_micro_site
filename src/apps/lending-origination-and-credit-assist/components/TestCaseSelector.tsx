import { useState } from 'react';
import { Loader2, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/apps/lending-origination-and-credit-assist/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/apps/lending-origination-and-credit-assist/components/ui/select';
import { UploadedDocument, AssetInfo } from '@/apps/lending-origination-and-credit-assist/contexts/LoanApplicationContext';
import { uploadDocumentAssets } from '@/apps/lending-origination-and-credit-assist/services/lyzrAgents';

export type TestCaseId = 'eligible' | 'not-eligible';

interface TestCaseDef {
  id: TestCaseId;
  loanId: string;
  label: string;
  files: string[];
}

const TEST_CASES: TestCaseDef[] = [
  {
    id: 'eligible',
    loanId: '1234567890',
    label: 'Loan ID 1234567890',
    files: [
      '/test-cases/eligible/Balance_Sheet.pdf',
      '/test-cases/eligible/Bank_Statement.pdf',
      '/test-cases/eligible/Income_Statement.pdf',
      '/test-cases/eligible/Loan_Application.pdf',
    ],
  },
  {
    id: 'not-eligible',
    loanId: '1234567891',
    label: 'Loan ID 1234567891',
    files: [
      '/test-cases/not-eligible/Balance_Sheet_Latest_FY.pdf',
      '/test-cases/not-eligible/Bank_Statement_Last_3_Months.pdf',
      '/test-cases/not-eligible/Income_Statement_Latest_FY.pdf',
      '/test-cases/not-eligible/Loan_Application_Form.pdf',
    ],
  },
];

const CACHE_PREFIX = 'lyzr_testcase_assets_v2_';

function getCachedAssets(id: TestCaseId): AssetInfo[] | null {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + id);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    return null;
  } catch { return null; }
}

function setCachedAssets(id: TestCaseId, assets: AssetInfo[]) {
  localStorage.setItem(CACHE_PREFIX + id, JSON.stringify(assets));
}

async function fetchFileAsUploaded(path: string): Promise<UploadedDocument> {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Failed to fetch ${path}`);
  const blob = await res.blob();
  const name = path.split('/').pop() || 'document.pdf';
  const file = new File([blob], name, { type: 'application/pdf' });
  return {
    id: `${Date.now()}-${name}`,
    name,
    type: 'application/pdf',
    file,
    uploadedAt: new Date(),
  };
}

interface TestCaseSelectorProps {
  userId: string;
  sessionId: string;
  onLoaded: (docs: UploadedDocument[], assetIds: AssetInfo[]) => void;
}

export function TestCaseSelector({ userId, sessionId, onLoaded }: TestCaseSelectorProps) {
  const [selectedLoanId, setSelectedLoanId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLoad = async () => {
    const testCase = TEST_CASES.find((tc) => tc.loanId === selectedLoanId);
    if (!testCase) {
      toast.error('Select a Loan ID', { description: 'Please choose a Loan ID first.' });
      return;
    }

    setIsLoading(true);
    try {
      const docs = await Promise.all(testCase.files.map(fetchFileAsUploaded));

      const cached = getCachedAssets(testCase.id);
      if (cached) {
        const matched: AssetInfo[] = docs.map((d, i) => {
          const hit = cached.find((c) => c.name === d.name);
          return hit ?? cached[i];
        }).filter(Boolean) as AssetInfo[];

        toast.success(`Loan ${testCase.loanId} loaded`, { description: 'Using cached asset IDs.' });
        onLoaded(docs, matched.length > 0 ? matched : cached);
        return;
      }

      toast.info(`Loading Loan ${testCase.loanId}...`, { description: `Uploading ${docs.length} documents` });
      const { assetIds, errors } = await uploadDocumentAssets(docs, userId, sessionId);
      if (assetIds.length === 0) {
        throw new Error(errors.join(', ') || 'No assets returned from Lyzr');
      }
      setCachedAssets(testCase.id, assetIds);
      toast.success(`Loan ${testCase.loanId} ready`, { description: `${assetIds.length} documents uploaded.` });
      onLoaded(docs, assetIds);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load loan';
      toast.error('Load error', { description: message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="banking-card p-5 mb-6 border border-primary/20 bg-primary/5">
      <div className="flex items-start gap-3 mb-4">
        <div className="p-2 rounded-md bg-primary/10">
          <Sparkles className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h3 className="font-semibold text-foreground">Quick Load by Loan ID</h3>
          <p className="text-sm text-muted-foreground">
            Skip manual upload — pick a Loan ID to auto-load a sample applicant.
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <Select value={selectedLoanId} onValueChange={setSelectedLoanId} disabled={isLoading}>
          <SelectTrigger className="flex-1">
            <SelectValue placeholder="Select a Loan ID" />
          </SelectTrigger>
          <SelectContent>
            {TEST_CASES.map((tc) => (
              <SelectItem key={tc.loanId} value={tc.loanId}>
                {tc.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button onClick={handleLoad} disabled={!selectedLoanId || isLoading}>
          {isLoading ? (<><Loader2 className="h-4 w-4 mr-1 animate-spin" />Uploading...</>) : 'Upload'}
        </Button>
      </div>
    </div>
  );
}
