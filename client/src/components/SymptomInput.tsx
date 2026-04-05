import { Mic, Paperclip, ArrowRight, Sparkles } from "lucide-react";
import { useState } from "react";

interface SymptomInputProps {
  onSubmit: (symptoms: string) => void;
}

const SymptomInput = ({ onSubmit }: SymptomInputProps) => {
  const [value, setValue] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const handleSubmit = () => {
    if (value.trim()) onSubmit(value.trim());
  };

  return (
    <div className="w-full max-w-2xl mx-auto animate-fade-in-scale" style={{ animationDelay: "100ms", animationFillMode: "both" }}>
      <div className={`relative rounded-2xl transition-all duration-500 ${isFocused ? "shadow-glow" : "shadow-card"}`}>
        {/* Decorative gradient border */}
        <div className={`absolute -inset-[1px] rounded-2xl bg-gradient-to-br from-primary/30 via-primary/10 to-transparent transition-opacity duration-500 ${isFocused ? "opacity-100" : "opacity-0"}`} />
        
        <div className="relative glass-strong rounded-2xl overflow-hidden">
          <div className="flex items-center gap-2 px-5 pt-4 pb-1">
            <Sparkles size={14} className="text-primary animate-pulse-soft" />
            <span className="text-xs font-medium text-primary/70 tracking-wide uppercase">AI Symptom Analysis</span>
          </div>
          <textarea
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit();
              }
            }}
            placeholder="Describe how you're feeling… e.g. chest tightness and shortness of breath for 3 days"
            rows={3}
            className="w-full resize-none bg-transparent px-5 py-3 pr-32 text-base text-foreground placeholder:text-muted-foreground/60 focus:outline-none"
          />
          <div className="absolute right-3 bottom-3 flex items-center gap-1">
            <button
              type="button"
              className="p-2.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-accent/60 transition-all duration-200 active:scale-90"
              title="Voice input"
            >
              <Mic size={18} />
            </button>
            <button
              type="button"
              className="p-2.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-accent/60 transition-all duration-200 active:scale-90"
              title="Upload document"
            >
              <Paperclip size={18} />
            </button>
            <button
              onClick={handleSubmit}
              disabled={!value.trim()}
              className="p-2.5 rounded-xl gradient-primary text-primary-foreground shadow-glow hover:shadow-lg disabled:opacity-30 disabled:shadow-none disabled:cursor-not-allowed transition-all duration-200 active:scale-90"
              title="Analyze symptoms"
            >
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
      <p className="text-center text-sm text-muted-foreground/70 mt-4">
        Type, speak, or upload a document — your data stays private
      </p>
    </div>
  );
};

export default SymptomInput;
