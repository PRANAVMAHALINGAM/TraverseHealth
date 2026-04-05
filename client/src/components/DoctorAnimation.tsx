import Lottie from "lottie-react";
import { useEffect, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";

const DoctorAnimation = () => {
  const [animationData, setAnimationData] = useState(null);
  const { t } = useLanguage();

  useEffect(() => {
    fetch("/doctor-animation.json")
      .then((res) => res.json())
      .then(setAnimationData);
  }, []);

  if (!animationData) return null;

  return (
    <div className="relative flex items-center gap-2">
      <div className="relative w-48 h-48 md:w-64 md:h-64">
        <div className="absolute inset-0 rounded-full bg-primary/10 blur-2xl scale-110" />
        <Lottie
          animationData={animationData}
          loop
          className="relative z-10 drop-shadow-lg"
        />
      </div>
      <div className="relative glass rounded-2xl rounded-bl-sm px-5 py-3 shadow-card animate-fade-in max-w-[180px]" style={{ animationDelay: "600ms", animationFillMode: "both" }}>
        <p className="text-sm font-semibold text-foreground leading-snug">
          {t.speechBubble}
        </p>
        <p className="text-xs text-muted-foreground mt-1">{t.speechBubbleSub}</p>
      </div>
    </div>
  );
};

export default DoctorAnimation;
