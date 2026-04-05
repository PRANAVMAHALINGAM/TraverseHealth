import { AlertTriangle, AlertCircle, CheckCircle2 } from "lucide-react";
import type { UrgencyLevel } from "@/lib/triage";
import { useLanguage } from "@/contexts/LanguageContext";

interface UrgencyCardProps {
  level: UrgencyLevel;
  explanation: string; // now a translation key like "urgencyExplEmergency"
}

const UrgencyCard = ({ level, explanation }: UrgencyCardProps) => {
  const { t } = useLanguage();

  const config: Record<UrgencyLevel, { label: string; icon: typeof AlertTriangle; gradient: string; glow: string; iconBg: string }> = {
    emergency: {
      label: t.emergency,
      icon: AlertTriangle,
      gradient: "from-[hsl(0,72%,55%)] to-[hsl(15,80%,50%)]",
      glow: "shadow-[0_0_50px_-10px] shadow-destructive/50",
      iconBg: "bg-destructive/15",
    },
    urgent: {
      label: t.urgent,
      icon: AlertCircle,
      gradient: "from-[hsl(30,90%,55%)] to-[hsl(40,85%,50%)]",
      glow: "shadow-[0_0_50px_-10px] shadow-[hsl(30,90%,55%)]/40",
      iconBg: "bg-[hsl(30,90%,55%)]/15",
    },
    routine: {
      label: t.routine,
      icon: CheckCircle2,
      gradient: "from-[hsl(142,60%,42%)] to-[hsl(160,55%,40%)]",
      glow: "shadow-[0_0_50px_-10px] shadow-[hsl(142,60%,42%)]/40",
      iconBg: "bg-[hsl(142,60%,42%)]/15",
    },
  };

  const { label, icon: Icon, gradient, glow, iconBg } = config[level];
  const translatedExplanation = t[explanation] || explanation;

  return (
    <div className={`glass rounded-2xl p-8 ${glow} transition-all duration-300`}>
      <div className="flex flex-col items-center text-center gap-5">
        <div className={`w-16 h-16 rounded-2xl ${iconBg} flex items-center justify-center`}>
          <Icon size={28} className="text-foreground" />
        </div>
        <span className={`inline-flex items-center px-6 py-2.5 rounded-full text-sm font-bold tracking-widest text-primary-foreground bg-gradient-to-r ${gradient}`}>
          {label}
        </span>
        <p className="text-muted-foreground text-base max-w-lg leading-relaxed">{translatedExplanation}</p>
      </div>
    </div>
  );
};

export default UrgencyCard;
