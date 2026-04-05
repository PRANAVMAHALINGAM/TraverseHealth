import { useState, useCallback } from "react";
import Header from "@/components/Header";
import ChatBot from "@/components/ChatBot";
import LoadingState from "@/components/LoadingState";
import UrgencyCard from "@/components/UrgencyCard";
import SpecialtyCard from "@/components/SpecialtyCard";
import ProviderGrid from "@/components/ProviderGrid";
import DocumentInsights from "@/components/DocumentInsights";
import DoctorAnimation from "@/components/DoctorAnimation";
import { analyzeSymptoms, type TriageResult } from "@/lib/triage";
import { type UploadedDocuments } from "@/components/DocumentUpload";
import { ArrowRight, Shield, Clock, Stethoscope, Compass } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { getHeroKeyword } from "@/lib/translations";

type AppState = "landing" | "chat" | "loading" | "results";

const Index = () => {
  const [state, setState] = useState<AppState>("landing");
  const [result, setResult] = useState<TriageResult | null>(null);
  const { t, language } = useLanguage();

  const FEATURES = [
    { icon: Clock, title: t.featureInstantTriage, desc: t.featureInstantTriageDesc },
    { icon: Stethoscope, title: t.featureSmartMatching, desc: t.featureSmartMatchingDesc },
    { icon: Shield, title: t.featureDocumentAware, desc: t.featureDocumentAwareDesc },
  ];

  const handleComplete = useCallback(async (
    symptoms: string,
    docs: UploadedDocuments,
    precomputedResult?: TriageResult
  ) => {
    // LLM-driven triage already computed the result — skip loading
    if (precomputedResult) {
      setResult(precomputedResult);
      setState("results");
      return;
    }
    setState("loading");
    try {
      const triageResult = await analyzeSymptoms(symptoms, docs);
      setResult(triageResult);
      setState("results");
    } catch (err) {
      console.error("Triage failed:", err);
      setState("landing");
    }
  }, []);

  const handleReset = () => {
    setState("landing");
    setResult(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header onLogoClick={handleReset} />
      <main className="pt-16">
        {/* Landing Page */}
        {state === "landing" && (
          <section className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] px-6 text-center">
            <div className="animate-fade-in mb-4">
              <DoctorAnimation />
            </div>

            <h1 className="text-3xl md:text-4xl font-extrabold text-foreground leading-tight mb-2 animate-fade-in" style={{ animationDelay: "200ms", animationFillMode: "both" }}>
              {t.heroTitle1}<span className="text-gradient">{getHeroKeyword(language)}</span>{t.heroTitle2}
            </h1>
            <p className="text-muted-foreground text-base max-w-md mb-5 animate-fade-in" style={{ animationDelay: "400ms", animationFillMode: "both" }}>
              {t.heroSubtitle}
            </p>

            {/* Disclaimer */}
            <div className="mb-5 animate-fade-in" style={{ animationDelay: "500ms", animationFillMode: "both" }}>
              <div className="inline-flex items-center gap-2 rounded-full bg-amber-50/80 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-800/40 px-4 py-2">
                <Compass size={12} className="text-amber-600 dark:text-amber-400 flex-shrink-0" />
                <p className="text-[11px] text-amber-700/90 dark:text-amber-400/80 whitespace-nowrap"><span className="font-semibold text-amber-800 dark:text-amber-300">{t.disclaimerBold}</span> {t.disclaimer}</p>
              </div>
            </div>

            <button
              onClick={() => setState("chat")}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl gradient-primary text-primary-foreground font-semibold text-sm shadow-glow hover:opacity-90 active:scale-95 transition-all animate-fade-in"
              style={{ animationDelay: "600ms", animationFillMode: "both" }}
            >
              {t.getStarted} <ArrowRight size={16} />
            </button>

            {/* Feature pills */}
            <div className="flex flex-wrap justify-center gap-3 mt-8 animate-fade-in" style={{ animationDelay: "800ms", animationFillMode: "both" }}>
              {FEATURES.map((f) => (
                <div key={f.title} className="flex items-center gap-2.5 glass rounded-2xl px-4 py-2.5 shadow-card">
                  <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center flex-shrink-0">
                    <f.icon size={14} className="text-primary-foreground" />
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-semibold text-foreground">{f.title}</p>
                    <p className="text-[10px] text-muted-foreground">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Chat */}
        {state === "chat" && <ChatBot onComplete={handleComplete} />}

        {/* Loading */}
        {state === "loading" && (
          <section className="flex items-center justify-center min-h-[calc(100vh-4rem)] px-6">
            <LoadingState />
          </section>
        )}

        {/* Results */}
        {state === "results" && result && (
          <section className="max-w-4xl mx-auto px-6 py-16 space-y-8">
            <div className="text-center mb-4 animate-fade-in">
              <h2 className="text-2xl font-extrabold text-foreground mb-2">{t.yourResults}</h2>
              <p className="text-muted-foreground">{t.yourResultsSub}</p>
            </div>
            {result.documentInsights.length > 0 && (
              <div className="animate-fade-in-scale" style={{ animationFillMode: "both" }}>
                <DocumentInsights insights={result.documentInsights} />
              </div>
            )}
            <div className="animate-fade-in-scale" style={{ animationDelay: "100ms", animationFillMode: "both" }}>
              <UrgencyCard level={result.urgency} explanation={result.urgencyExplanation} />
            </div>
            <div className="animate-fade-in-scale" style={{ animationDelay: "200ms", animationFillMode: "both" }}>
              <SpecialtyCard specialty={result.specialty} />
            </div>
            <div className="animate-fade-in-scale" style={{ animationDelay: "300ms", animationFillMode: "both" }}>
              <ProviderGrid providers={result.providers} />
            </div>
            <div className="text-center pt-6 animate-fade-in" style={{ animationDelay: "400ms", animationFillMode: "both" }}>
              <button
                onClick={handleReset}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl glass text-muted-foreground hover:text-foreground hover:shadow-card transition-all duration-300"
              >
                {t.startNew}
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default Index;
