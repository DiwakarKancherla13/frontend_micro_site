import { useState, useCallback } from "react";
import { Upload, FileText, X, Loader2, Sparkles, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface FileUploaderProps {
  onProcess: (file: File) => void;
  isProcessing: boolean;
  onReset?: () => void;
  hasResults?: boolean;
}

const SAMPLES = [
  { label: "Sample 1", path: "/samples/coi_sample_1.pdf", filename: "coi_sample_1.pdf" },
  { label: "Sample 2", path: "/samples/coi_sample_2.pdf", filename: "coi_sample_2.pdf" },
  { label: "Sample 3", path: "/samples/coi_sample_3.pdf", filename: "coi_sample_3.pdf" },
];

export const FileUploader = ({ onProcess, isProcessing, onReset, hasResults }: FileUploaderProps) => {
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [loadingSample, setLoadingSample] = useState<string | null>(null);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped && (dropped.type === "application/pdf" || dropped.type === "image/png")) {
      setFile(dropped);
    } else if (dropped) {
      toast.error("Only PDF or PNG files are supported");
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) setFile(selected);
  };

  const loadSample = async (sample: typeof SAMPLES[number]) => {
    try {
      setLoadingSample(sample.path);
      const res = await fetch(sample.path);
      if (!res.ok) throw new Error("Could not load sample");
      const blob = await res.blob();
      const sampleFile = new File([blob], sample.filename, { type: "application/pdf" });
      setFile(sampleFile);
      toast.success(`Loaded ${sample.label}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load sample");
    } finally {
      setLoadingSample(null);
    }
  };

  return (
    <div className="h-full flex flex-col">
      <h2 className="text-lg font-semibold mb-4 text-foreground">Upload Document</h2>
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-xl flex flex-col items-center justify-center gap-3 transition-colors cursor-pointer min-h-[180px] p-4 ${
          dragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
        }`}
        onClick={() => !file && document.getElementById("coi-file-input")?.click()}
      >
        {file ? (
          <div className="flex flex-col items-center gap-3">
            <FileText className="h-12 w-12 text-primary" />
            <p className="text-sm font-medium text-foreground text-center break-all max-w-[200px]">{file.name}</p>
            <p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</p>
            <button
              onClick={(e) => { e.stopPropagation(); setFile(null); }}
              className="text-xs text-destructive hover:underline flex items-center gap-1"
            >
              <X className="h-3 w-3" /> Remove
            </button>
          </div>
        ) : (
          <>
            <Upload className="h-10 w-10 text-muted-foreground" />
            <p className="text-sm text-muted-foreground text-center">
              Drag &amp; drop a PDF or PNG here<br />or click to browse
            </p>
          </>
        )}
        <input id="coi-file-input" type="file" accept=".pdf,.png,application/pdf,image/png" className="hidden" onChange={handleFileChange} />
      </div>

      <Button
        className="mt-4 w-full"
        disabled={!file || isProcessing}
        onClick={() => file && onProcess(file)}
      >
        {isProcessing ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Processing...</> : "Process Document"}
      </Button>

      <Button
        variant="outline"
        className="mt-2 w-full"
        disabled={isProcessing || (!file && !hasResults)}
        onClick={() => {
          setFile(null);
          onReset?.();
          toast.success("Reset complete");
        }}
      >
        <RotateCcw className="h-4 w-4 mr-2" /> Reset
      </Button>

      <div className="mt-6 pt-5 border-t">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Don't have a COI? Try a sample</h3>
        </div>
        <p className="text-xs text-muted-foreground mb-3">
          Click any sample below to load it into the uploader, then hit "Process Document".
        </p>
        <div className="space-y-2">
          {SAMPLES.map((s) => (
            <button
              key={s.path}
              onClick={() => loadSample(s)}
              disabled={isProcessing || loadingSample !== null}
              className="w-full text-left flex items-center gap-2 px-3 py-2 rounded-md border border-border bg-background hover:bg-accent hover:border-primary/50 transition-colors text-sm text-foreground disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loadingSample === s.path ? (
                <Loader2 className="h-4 w-4 animate-spin text-primary shrink-0" />
              ) : (
                <FileText className="h-4 w-4 text-primary shrink-0" />
              )}
              <span className="truncate">{s.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
