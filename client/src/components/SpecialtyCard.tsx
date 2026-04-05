import { Stethoscope, ArrowRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface SpecialtyCardProps {
  specialty: string;
}

const SpecialtyCard = ({ specialty }: SpecialtyCardProps) => {
  const { t } = useLanguage();

  return (
    <div className="glass rounded-2xl p-6 shadow-card hover:shadow-card-hover transition-all duration-300">
      <div className="flex items-center gap-5">
        <div className="w-14 h-14 rounded-2xl gradient-primary shadow-glow flex items-center justify-center shrink-0">
          <Stethoscope size={24} className="text-primary-foreground" />
        </div>
        <div className="flex-1">
          <p className="text-sm text-muted-foreground font-medium mb-1">{t.recommendedSpecialty}</p>
          <p className="text-2xl font-bold text-gradient">{t[`spec${specialty.replace(/\s/g, '')}`] || specialty}</p>
        </div>
        <div className="hidden sm:flex w-10 h-10 rounded-xl bg-accent/60 items-center justify-center">
          <ArrowRight size={18} className="text-muted-foreground" />
        </div>
      </div>
    </div>
  );
};

export default SpecialtyCard;
