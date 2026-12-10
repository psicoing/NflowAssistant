import { useEffect, useState } from "react";
import { ExternalLink, Globe, Phone, ShieldAlert, X } from "lucide-react";
import { useLanguageContext } from "@/components/LanguageProvider";

export type CrisisLanguage = "es" | "en" | "fr";

interface CrisisSupportModalProps {
  open: boolean;
  onClose: () => void;
  countryCode?: string;
  language?: CrisisLanguage;
}

const crisisLabels: Record<
  CrisisLanguage,
  {
    title: string;
    subtitle: string;
    spainTitle: string;
    spainDesc: string;
    call024: string;
    ministryLink: string;
    spainEmergency: string;
    call112: string;
    international: string;
    internationalDesc: string;
    directory: string;
    localEmergencyNote: string;
    disclaimer: string;
    close: string;
  }
> = {
  es: {
    title: "No estás solo. Podemos ayudarte.",
    subtitle: "Encuentra apoyo emocional y ayuda especializada en cualquier país.",
    spainTitle: "España · Línea 024",
    spainDesc: "Línea gratuita y confidencial de atención a la conducta suicida (24h).",
    call024: "Llamar al 024",
    ministryLink: "Ministerio de Sanidad de España",
    spainEmergency: "Emergencia inmediata: 112",
    call112: "Llamar al 112",
    international: "Ayuda internacional",
    internationalDesc:
      "Directorio internacional de líneas de ayuda verificadas en más de 175 países.",
    directory: "Buscar ayuda en mi país",
    localEmergencyNote:
      "Si estás en peligro inmediato, contacta directamente con los servicios de emergencia locales de tu país.",
    disclaimer:
      "NUXA ofrece orientación y no sustituye la atención sanitaria ni los servicios de emergencia.",
    close: "Cerrar",
  },
  en: {
    title: "You are not alone. We can help.",
    subtitle: "Find emotional support and professional help anywhere in the world.",
    spainTitle: "Spain · 024 Helpline",
    spainDesc: "Free, confidential 24/7 suicide prevention and emotional support line.",
    call024: "Call 024",
    ministryLink: "Ministry of Health (Spain)",
    spainEmergency: "Immediate emergency: 112",
    call112: "Call 112",
    international: "International support",
    internationalDesc:
      "International directory of verified helplines across more than 175 countries.",
    directory: "Find help in my country",
    localEmergencyNote:
      "If you are in immediate danger, please contact your local emergency services directly.",
    disclaimer:
      "NUXA provides guidance and does not replace healthcare or emergency services.",
    close: "Close",
  },
  fr: {
    title: "Vous n'êtes pas seul(e). Nous pouvons vous aider.",
    subtitle: "Trouvez un soutien émotionnel et une aide spécialisée dans votre pays.",
    spainTitle: "Espagne · Ligne 024",
    spainDesc: "Ligne gratuite et confidentielle de prévention du suicide, disponible 24h/24.",
    call024: "Appeler le 024",
    ministryLink: "Ministère de la Santé (Espagne)",
    spainEmergency: "Urgence immédiate : 112",
    call112: "Appeler le 112",
    international: "Aide internationale",
    internationalDesc:
      "Annuaire international des lignes d'écoute vérifiées dans plus de 175 pays.",
    directory: "Trouver de l'aide dans mon pays",
    localEmergencyNote:
      "En cas de danger immédiat, contactez directement les services d'urgence locaux de votre pays.",
    disclaimer:
      "NUXA propose une orientation et ne remplace pas les soins médicaux ni les services d'urgence.",
    close: "Fermer",
  },
};

function detectIsSpain(explicitCountryCode?: string): boolean {
  if (explicitCountryCode) {
    return explicitCountryCode.toUpperCase() === "ES";
  }
  if (typeof window === "undefined") return false;
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (tz === "Europe/Madrid" || tz === "Atlantic/Canary") return true;
    const locale = (navigator.language || "").toUpperCase();
    if (locale.endsWith("-ES")) return true;
  } catch {
    return false;
  }
  return false;
}

export default function CrisisSupportModal({
  open,
  onClose,
  countryCode,
  language,
}: CrisisSupportModalProps) {
  const { currentLanguage } = useLanguageContext();
  const contextLang: CrisisLanguage =
    currentLanguage === "en" || currentLanguage === "fr" ? currentLanguage : "es";

  const [activeLang, setActiveLang] = useState<CrisisLanguage>(language || contextLang);

  useEffect(() => {
    if (open) {
      setActiveLang(language || contextLang);
    }
  }, [open, language, contextLang]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const isSpain = detectIsSpain(countryCode);
  const t = crisisLabels[activeLang] || crisisLabels.en;

  return (
    <div
      role="presentation"
      onClick={onClose}
      className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
      data-testid="crisis-support-modal-backdrop"
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="crisis-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[480px] max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 text-[#20242b] shadow-2xl"
        data-testid="crisis-support-modal"
      >
        <div className="flex items-center justify-between gap-3 mb-4">
          <div
            className="inline-flex items-center rounded-full border border-gray-200 bg-gray-100 p-0.5 text-xs font-semibold"
            role="group"
            aria-label="Language"
          >
            {(["es", "en", "fr"] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setActiveLang(code)}
                className={`rounded-full px-2.5 py-1 uppercase transition-colors ${
                  activeLang === code
                    ? "bg-[#183a32] text-white"
                    : "text-gray-600 hover:text-gray-900"
                }`}
                aria-pressed={activeLang === code}
                data-testid={`crisis-lang-${code}`}
              >
                {code}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-colors"
            data-testid="crisis-modal-close-icon"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <h2 id="crisis-title" className="text-2xl font-bold tracking-tight text-[#183a32]">
          {t.title}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-gray-600">{t.subtitle}</p>

        {isSpain && (
          <div
            className="mt-5 rounded-xl border border-emerald-200 bg-[#eef7f1] p-4"
            data-testid="crisis-spain-section"
          >
            <h3 className="text-base font-bold text-[#183a32]">{t.spainTitle}</h3>
            <p className="mt-1 text-sm text-gray-700">{t.spainDesc}</p>

            <div className="mt-3 flex flex-wrap gap-2">
              <a
                href="tel:024"
                className="inline-flex items-center gap-2 rounded-lg bg-[#1f5c4c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#17493c] transition-colors"
                data-testid="crisis-call-024"
              >
                <Phone className="h-4 w-4" />
                {t.call024}
              </a>
              <a
                href="https://www.sanidad.gob.es/linea024/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3.5 py-2.5 text-sm font-medium text-[#183a32] hover:bg-emerald-50 transition-colors"
                data-testid="crisis-ministry-link"
              >
                {t.ministryLink}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-emerald-200/80 pt-3">
              <p className="text-sm font-semibold text-red-800">{t.spainEmergency}</p>
              <a
                href="tel:112"
                className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-red-700 transition-colors"
                data-testid="crisis-call-112"
              >
                <Phone className="h-4 w-4" />
                {t.call112}
              </a>
            </div>
          </div>
        )}

        <div
          className="mt-4 rounded-xl border border-gray-200 bg-gray-50/70 p-4"
          data-testid="crisis-international-section"
        >
          <div className="flex items-center gap-2">
            <Globe className="h-5 w-5 text-[#1f5c4c]" />
            <h3 className="text-base font-bold text-[#183a32]">{t.international}</h3>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-gray-700">{t.internationalDesc}</p>
          <a
            href="https://findahelpline.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#183a32] px-4 py-3 text-sm font-semibold text-white hover:bg-[#122d26] transition-colors"
            data-testid="crisis-directory-link"
          >
            {t.directory}
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>

        <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-900 border border-amber-200/80">
          <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
          <p>{t.localEmergencyNote}</p>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-gray-500">{t.disclaimer}</p>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-800 hover:bg-gray-100 transition-colors"
          data-testid="crisis-modal-close-button"
        >
          {t.close}
        </button>
      </section>
    </div>
  );
}
