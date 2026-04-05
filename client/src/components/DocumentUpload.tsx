import { Upload, FileText, CreditCard, Pill, TestTube, CheckCircle2, X, Sparkles } from "lucide-react";
import { useState, useRef } from "react";

export interface UploadedDocuments {
  id: boolean;
  insurance: boolean;
  medications: boolean;
  testResults: boolean;
}

interface DocumentSlot {
  key: keyof UploadedDocuments;
  label: string;
  description: string;
  icon: typeof FileText;
  accepted: string;
  benefit: string;
}

const documentSlots: DocumentSlot[] = [
  {
    key: "id",
    label: "Government ID",
    description: "Driver's license, passport, or state ID",
    icon: CreditCard,
    accepted: "image/*,.pdf",
    benefit: "Speeds up check-in at the provider",
  },
  {
    key: "insurance",
    label: "Insurance Card",
    description: "Front and back of your insurance card",
    icon: FileText,
    accepted: "image/*,.pdf",
    benefit: "Filters providers that accept your plan",
  },
  {
    key: "medications",
    label: "Medication List",
    description: "Current prescriptions and dosages",
    icon: Pill,
    accepted: "image/*,.pdf,.doc,.docx,.txt",
    benefit: "Helps avoid drug interactions",
  },
  {
    key: "testResults",
    label: "Recent Test Results",
    description: "Lab work, imaging, or other results",
    icon: TestTube,
    accepted: "image/*,.pdf,.doc,.docx",
    benefit: "Improves specialty matching accuracy",
  },
];

interface DocumentUploadProps {
  onDocumentsChange: (docs: UploadedDocuments) => void;
  documents: UploadedDocuments;
}

const DocumentUpload = ({ onDocumentsChange, documents }: DocumentUploadProps) => {
  const [files, setFiles] = useState<Record<string, File | null>>({});
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const handleFileSelect = (key: keyof UploadedDocuments, file: File) => {
    setFiles((prev) => ({ ...prev, [key]: file }));
    onDocumentsChange({ ...documents, [key]: true });
  };

  const handleRemoveFile = (key: keyof UploadedDocuments) => {
    setFiles((prev) => ({ ...prev, [key]: null }));
    onDocumentsChange({ ...documents, [key]: false });
    const input = fileInputRefs.current[key];
    if (input) input.value = "";
  };

  const uploadedCount = Object.values(documents).filter(Boolean).length;

  return (
    <div className="w-full max-w-2xl mx-auto mt-6 animate-fade-in-scale" style={{ animationDelay: "200ms", animationFillMode: "both" }}>
      <div className="glass rounded-2xl p-5 shadow-card">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-accent/30 flex items-center justify-center">
            <Upload size={18} className="text-primary" />
          </div>
          <div>
            <h3 className="font-bold text-foreground text-sm">Upload Documents for Better Results</h3>
            <p className="text-xs text-muted-foreground">
              {uploadedCount === 0
                ? "Optional — helps us give more accurate recommendations"
                : `${uploadedCount} of ${documentSlots.length} provided`}
            </p>
          </div>
          {uploadedCount > 0 && (
            <div className="ml-auto flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10">
              <Sparkles size={12} className="text-primary" />
              <span className="text-xs font-medium text-primary">Enhanced</span>
            </div>
          )}
        </div>

        {/* Progress */}
        <div className="w-full h-1 rounded-full bg-accent/40 mb-5 overflow-hidden">
          <div
            className="h-full rounded-full gradient-primary transition-all duration-500"
            style={{ width: `${(uploadedCount / documentSlots.length) * 100}%` }}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          {documentSlots.map((slot) => {
            const Icon = slot.icon;
            const hasFile = !!files[slot.key];

            return (
              <div
                key={slot.key}
                className={`relative group rounded-xl border-2 border-dashed transition-all duration-300 ${
                  hasFile
                    ? "border-primary/40 bg-primary/5"
                    : "border-border/50 hover:border-primary/30 hover:bg-accent/20"
                }`}
              >
                <input
                  ref={(el) => {
                    fileInputRefs.current[slot.key] = el;
                  }}
                  type="file"
                  accept={slot.accepted}
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileSelect(slot.key, file);
                  }}
                />

                <button
                  type="button"
                  onClick={() => fileInputRefs.current[slot.key]?.click()}
                  className="w-full p-3.5 text-left"
                >
                  <div className="flex items-start gap-2.5">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors duration-300 ${
                        hasFile
                          ? "bg-primary/20 text-primary"
                          : "bg-accent/40 text-muted-foreground group-hover:text-primary group-hover:bg-primary/10"
                      }`}
                    >
                      {hasFile ? <CheckCircle2 size={16} /> : <Icon size={16} />}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-xs text-foreground">{slot.label}</p>
                      {hasFile ? (
                        <p className="text-[10px] text-primary truncate mt-0.5">{files[slot.key]!.name}</p>
                      ) : (
                        <p className="text-[10px] text-muted-foreground/70 mt-0.5">{slot.benefit}</p>
                      )}
                    </div>
                  </div>
                </button>

                {hasFile && (
                  <button
                    type="button"
                    onClick={() => handleRemoveFile(slot.key)}
                    className="absolute top-1.5 right-1.5 p-1 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                    title="Remove file"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <p className="text-[10px] text-muted-foreground/50 text-center mt-3">
          Files stay on your device — they help personalize your results
        </p>
      </div>
    </div>
  );
};

export default DocumentUpload;
