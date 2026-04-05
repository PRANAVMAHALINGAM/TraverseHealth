import { Sparkles, FileCheck } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface DocumentInsightsProps {
  insights: string[]; // translation keys like "insightInsurance"
}

const DocumentInsights = ({ insights }: DocumentInsightsProps) => {
  const { t } = useLanguage();

  if (insights.length === 0) return null;

  return (
    <div className="glass rounded-2xl p-6 shadow-card border border-primary/20 bg-primary/5">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl gradient-primary shadow-glow flex items-center justify-center">
          <Sparkles size={18} className="text-primary-foreground" />
        </div>
        <div>
          <h3 className="font-bold text-foreground text-sm">{t.docEnhancedResults}</h3>
          <p className="text-xs text-muted-foreground">{t.docEnhancedResultsSub}</p>
        </div>
      </div>
      <div className="space-y-2">
        {insights.map((insightKey, i) => (
          <div key={i} className="flex items-start gap-2.5 text-sm text-foreground/80">
            <FileCheck size={14} className="text-primary mt-0.5 shrink-0" />
            <span className="leading-relaxed">{t[insightKey] || insightKey}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DocumentInsights;
