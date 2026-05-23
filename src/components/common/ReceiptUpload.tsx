import { useRef, useState } from "react";
import { Upload, FileText, X } from "lucide-react";
import { cn } from "@/lib/utils";

type ReceiptUploadProps = {
  className?: string;
  files?: File[];
  onFilesChange?: (files: File[]) => void;
  disabled?: boolean;
};

export function ReceiptUpload({ className, files, onFilesChange, disabled }: ReceiptUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [internalFiles, setInternalFiles] = useState<File[]>([]);
  const selectedFiles = files ?? internalFiles;

  const updateFiles = (nextFiles: File[]) => {
    if (onFilesChange) {
      onFilesChange(nextFiles);
      return;
    }
    setInternalFiles(nextFiles);
  };

  const onPick = (list: FileList | null) => {
    if (!list || disabled) return;
    updateFiles([...selectedFiles, ...Array.from(list)]);
  };

  return (
    <div className={cn("space-y-3", className)}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
        className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-muted/30 p-8 text-sm text-muted-foreground transition hover:border-primary hover:bg-primary-soft/40 hover:text-primary disabled:pointer-events-none disabled:opacity-60"
      >
        <Upload className="h-6 w-6" />
        <span className="font-medium">Clique para enviar o comprovante</span>
        <span className="text-xs">PDF, PNG ou JPG até 10MB</span>
      </button>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
        className="hidden"
        onChange={event => {
          onPick(event.target.files);
          event.target.value = "";
        }}
      />
      {selectedFiles.length > 0 && (
        <ul className="space-y-2">
          {selectedFiles.map((file, index) => (
            <li key={`${file.name}-${index}`} className="flex items-center justify-between rounded-lg border bg-card p-3 text-sm">
              <div className="flex min-w-0 items-center gap-2">
                <FileText className="h-4 w-4 shrink-0 text-primary" />
                <span className="truncate font-medium">{file.name}</span>
                <span className="shrink-0 text-xs text-muted-foreground">{(file.size / 1024).toFixed(0)} KB</span>
              </div>
              <button
                type="button"
                disabled={disabled}
                onClick={() => updateFiles(selectedFiles.filter((_, fileIndex) => fileIndex !== index))}
                className="text-muted-foreground hover:text-destructive disabled:pointer-events-none disabled:opacity-50"
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
