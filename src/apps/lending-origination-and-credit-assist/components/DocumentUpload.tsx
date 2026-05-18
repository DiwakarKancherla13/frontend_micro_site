import { useState, useCallback } from 'react';
import { Upload, FileText, X, CheckCircle2, AlertCircle, Eye } from 'lucide-react';
import { Button } from '@/apps/lending-origination-and-credit-assist/components/ui/button';
import { cn } from '@/apps/lending-origination-and-credit-assist/lib/utils';

interface DocumentRequirement {
  id: string;
  name: string;
  description: string;
  required: boolean;
  sampleUrl: string;
}

interface UploadedFile {
  id: string;
  name: string;
  type: string;
  file: File;
}

const REQUIRED_DOCUMENTS: DocumentRequirement[] = [
  { id: 'balance-sheet', name: 'Balance Sheet', description: 'Latest audited balance sheet', required: true, sampleUrl: '/test-cases/eligible/Balance_Sheet.pdf' },
  { id: 'income-statement', name: 'Income Statement / P&L', description: 'Profit and loss statement', required: true, sampleUrl: '/test-cases/eligible/Income_Statement.pdf' },
  { id: 'bank-statements', name: 'Bank Statements', description: 'Last 6 months bank statements', required: true, sampleUrl: '/test-cases/eligible/Bank_Statement.pdf' },
  { id: 'loan-application', name: 'Loan Application Form', description: 'Completed application form', required: true, sampleUrl: '/test-cases/eligible/Loan_Application.pdf' },
];

interface DocumentUploadProps {
  onFilesChange: (files: UploadedFile[]) => void;
  uploadedFiles: UploadedFile[];
}

export function DocumentUpload({ onFilesChange, uploadedFiles }: DocumentUploadProps) {
  const [isDragging, setIsDragging] = useState(false);

  const processFiles = (files: File[]) => {
    const pdfFiles = files.filter(f => f.type === 'application/pdf');
    const newFiles: UploadedFile[] = pdfFiles.map(file => ({
      id: `${Date.now()}-${file.name}`,
      name: file.name,
      type: file.type,
      file,
    }));
    onFilesChange([...uploadedFiles, ...newFiles]);
  };

  const handleDragOver = useCallback((e: React.DragEvent) => { e.preventDefault(); setIsDragging(true); }, []);
  const handleDragLeave = useCallback((e: React.DragEvent) => { e.preventDefault(); setIsDragging(false); }, []);
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setIsDragging(false);
    processFiles(Array.from(e.dataTransfer.files));
  }, [uploadedFiles, onFilesChange]);
  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) processFiles(Array.from(e.target.files));
  }, [uploadedFiles, onFilesChange]);

  const removeFile = (id: string) => onFilesChange(uploadedFiles.filter(f => f.id !== id));
  const allRequiredUploaded = uploadedFiles.length >= REQUIRED_DOCUMENTS.length;

  return (
    <div className="space-y-6">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "border-2 border-dashed rounded-lg p-8 transition-all duration-200 text-center",
          isDragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50 hover:bg-muted/50"
        )}
      >
        <Upload className={cn("h-12 w-12 mx-auto mb-4 transition-colors", isDragging ? "text-primary" : "text-muted-foreground")} />
        <p className="text-lg font-medium text-foreground mb-2">Drag & drop your documents here</p>
        <p className="text-sm text-muted-foreground mb-4">or click to browse files (PDF only)</p>
        <input type="file" accept="application/pdf" multiple onChange={handleFileInput} className="hidden" id="lending-file-upload" />
        <Button variant="outline" asChild>
          <label htmlFor="lending-file-upload" className="cursor-pointer">Browse Files</label>
        </Button>
      </div>

      <div className="banking-card p-4">
        <h4 className="font-semibold text-foreground mb-4 flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" />
          Required Documents
        </h4>
        <div className="space-y-3">
          {REQUIRED_DOCUMENTS.map((doc, index) => {
            const isUploaded = index < uploadedFiles.length;
            return (
              <div key={doc.id} className={cn("flex items-center justify-between p-3 rounded-lg transition-colors", isUploaded ? "bg-success/10" : "bg-muted/50")}>
                <div className="flex items-center gap-3 min-w-0">
                  {isUploaded ? <CheckCircle2 className="h-5 w-5 text-success flex-shrink-0" /> : <AlertCircle className="h-5 w-5 text-muted-foreground flex-shrink-0" />}
                  <div className="min-w-0">
                    <p className="font-medium text-sm text-foreground">{doc.name}</p>
                    <p className="text-xs text-muted-foreground">{doc.description}</p>
                  </div>
                </div>
                {doc.required && !isUploaded && <span className="text-xs text-destructive font-medium">Required</span>}
              </div>
            );
          })}
        </div>
      </div>

      {uploadedFiles.length > 0 && (
        <div className="banking-card p-4">
          <h4 className="font-semibold text-foreground mb-4">Uploaded Files ({uploadedFiles.length})</h4>
          <div className="space-y-2">
            {uploadedFiles.map((file) => {
              const handleView = () => {
                const url = URL.createObjectURL(file.file);
                window.open(url, '_blank', 'noopener,noreferrer');
                setTimeout(() => URL.revokeObjectURL(url), 60_000);
              };
              return (
                <div key={file.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-3 min-w-0">
                    <FileText className="h-5 w-5 text-primary flex-shrink-0" />
                    <span className="text-sm font-medium text-foreground truncate max-w-[300px]">{file.name}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="sm" onClick={handleView} className="h-8 gap-1 text-muted-foreground hover:text-primary">
                      <Eye className="h-4 w-4" />
                      <span className="hidden sm:inline">View</span>
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => removeFile(file.id)} className="h-8 w-8 text-muted-foreground hover:text-destructive">
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {allRequiredUploaded && (
        <div className="flex items-center gap-2 p-4 bg-success/10 rounded-lg border border-success/20">
          <CheckCircle2 className="h-5 w-5 text-success" />
          <span className="text-sm font-medium text-success">All required documents uploaded. Ready to proceed.</span>
        </div>
      )}
    </div>
  );
}
