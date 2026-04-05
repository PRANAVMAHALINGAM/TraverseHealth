import { ChevronDown, Globe, Compass } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLanguage } from "@/contexts/LanguageContext";
import { LANGUAGES } from "@/lib/translations";

const Header = ({ onLogoClick }: { onLogoClick?: () => void }) => {
  const { language, setLanguage } = useLanguage();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass-strong">
      <div className="max-w-6xl mx-auto flex items-center justify-between px-6 h-16">
        <button onClick={onLogoClick} className="flex items-center gap-2.5 hover:opacity-80 transition-opacity">
          <div className="w-8 h-8 rounded-xl gradient-primary flex items-center justify-center shadow-glow">
            <Compass size={16} className="text-primary-foreground" />
          </div>
          <span className="text-lg font-bold tracking-tight text-foreground">
            Traverse<span className="text-gradient">Health</span>
          </span>
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors outline-none px-3 py-1.5 rounded-xl hover:bg-accent/50">
            <Globe size={15} />
            {language}
            <ChevronDown size={13} />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="glass">
            {LANGUAGES.map((lang) => (
              <DropdownMenuItem key={lang} onClick={() => setLanguage(lang)}>
                {lang}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};

export default Header;
