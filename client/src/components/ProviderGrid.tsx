import { MapPin, ExternalLink, Phone, Building2 } from "lucide-react";
import type { Provider } from "@/lib/triage";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";

interface ProviderGridProps {
  providers: Provider[];
}

const ProviderGrid = ({ providers }: ProviderGridProps) => {
  const { t } = useLanguage();

  return (
    <div>
      <h3 className="text-xl font-bold text-foreground mb-5">{t.nearbyProviders}</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {providers.map((provider, i) => (
          <div
            key={i}
            className="glass rounded-2xl p-5 shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300 flex flex-col min-h-0 overflow-hidden"
            style={{ animationDelay: `${i * 100}ms` }}
          >
            {/* Name */}
            <h4 className="font-bold text-foreground text-base mb-2 break-words leading-tight">
              {provider.name}
            </h4>

            {/* Organization */}
            {provider.organization && (
              <div className="flex items-start gap-2 text-sm text-muted-foreground mb-2">
                <Building2 size={14} className="text-primary shrink-0 mt-0.5" />
                <span className="break-words leading-snug">{provider.organization}</span>
              </div>
            )}

            {/* Specialty badge — wraps instead of overflowing */}
            {provider.specialty && (
              <div className="mb-3">
                <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-primary/15 text-primary break-words leading-normal">
                  {provider.specialty}
                </span>
              </div>
            )}

            {/* Address */}
            {provider.address && (
              <div className="flex items-start gap-2 text-sm text-muted-foreground mb-2">
                <MapPin size={14} className="text-primary shrink-0 mt-0.5" />
                <span className="leading-snug break-words">{provider.address}</span>
              </div>
            )}

            {/* Phone */}
            {provider.phone && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                <Phone size={14} className="text-primary shrink-0" />
                <a href={`tel:${provider.phone}`} className="hover:text-foreground transition-colors">
                  {provider.phone}
                </a>
              </div>
            )}

            {/* Buttons — always at bottom, stack on small cards */}
            <div className="mt-auto pt-2 flex flex-col gap-2 sm:flex-row">
              {provider.directionsUrl && (
                <Button
                  size="sm"
                  asChild
                  className="flex-1 rounded-xl gradient-primary text-primary-foreground shadow-glow hover:shadow-lg active:scale-95 transition-all border-0 text-xs px-3"
                >
                  <a href={provider.directionsUrl} target="_blank" rel="noopener noreferrer">
                    <MapPin size={12} className="mr-1 shrink-0" />
                    Directions
                  </a>
                </Button>
              )}
              <Button
                size="sm"
                className="flex-1 rounded-xl gradient-primary text-primary-foreground shadow-glow hover:shadow-lg active:scale-95 transition-all border-0 text-xs px-3"
              >
                <ExternalLink size={12} className="mr-1 shrink-0" />
                {t.getMoreInfo}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProviderGrid;
