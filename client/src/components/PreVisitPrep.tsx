import { ClipboardList, CheckCircle2 } from "lucide-react";

interface PreVisitPrepProps {
  instructions: string[];
}

const PreVisitPrep = ({ instructions }: PreVisitPrepProps) => {
  return (
    <div className="glass rounded-2xl p-8 shadow-card">
      <div className="flex items-center gap-4 mb-6">
        <div className="w-12 h-12 rounded-2xl gradient-primary shadow-glow flex items-center justify-center">
          <ClipboardList size={22} className="text-primary-foreground" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-foreground">Pre-Visit Preparation</h3>
          <p className="text-sm text-muted-foreground">Personalized based on your uploads</p>
        </div>
      </div>
      <ul className="space-y-3">
        {instructions.map((item, i) => {
          const isCompleted = item.startsWith("✓");
          return (
            <li
              key={i}
              className={`flex items-start gap-3 text-sm rounded-xl px-4 py-3 ${
                isCompleted
                  ? "bg-primary/10 text-primary font-medium"
                  : "bg-accent/30 text-foreground/80"
              }`}
            >
              <CheckCircle2
                size={16}
                className={`mt-0.5 shrink-0 ${isCompleted ? "text-primary" : "text-muted-foreground/50"}`}
              />
              <span className="leading-relaxed">{item}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default PreVisitPrep;
