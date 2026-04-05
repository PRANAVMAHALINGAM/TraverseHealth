import { Sparkles } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const LoadingState = () => {
  const { t } = useLanguage();

  return (
    <div className="w-full max-w-md mx-auto animate-fade-in">
      <div className="flex flex-col items-center gap-8 py-12">
        <div className="relative">
          <div className="absolute inset-0 rounded-full gradient-primary opacity-20 blur-xl animate-pulse-soft" />
          <div className="relative h-20 w-20 rounded-full gradient-primary shadow-glow flex items-center justify-center">
            <Sparkles size={28} className="text-primary-foreground animate-shimmer" />
          </div>
          <div className="absolute -inset-4 rounded-full border border-primary/10 animate-[spin_8s_linear_infinite]" />
          <div className="absolute -inset-8 rounded-full border border-primary/5 animate-[spin_12s_linear_infinite_reverse]" />
        </div>
        <div className="space-y-3 w-full max-w-xs">
          <div className="h-2.5 w-full rounded-full bg-primary/10 overflow-hidden">
            <div className="h-full w-2/3 rounded-full gradient-primary animate-[shimmer_1.5s_ease-in-out_infinite]" />
          </div>
          <div className="h-2.5 w-3/4 rounded-full bg-primary/10 overflow-hidden">
            <div className="h-full w-1/2 rounded-full gradient-primary animate-[shimmer_1.5s_ease-in-out_infinite_200ms]" />
          </div>
          <div className="h-2.5 w-1/2 mx-auto rounded-full bg-primary/10 overflow-hidden">
            <div className="h-full w-3/4 rounded-full gradient-primary animate-[shimmer_1.5s_ease-in-out_infinite_400ms]" />
          </div>
        </div>
        <div className="text-center">
          <p className="text-base font-medium text-foreground mb-1">{t.loadingTitle}</p>
          <p className="text-sm text-muted-foreground">{t.loadingSub}</p>
        </div>
      </div>
    </div>
  );
};

export default LoadingState;
