import { Globe, Phone } from "lucide-react";
import { Link } from "wouter";
import { useLanguageContext } from "@/components/LanguageProvider";

const emergencyCopy = {
  es: {
    label: "Ayuda urgente · Internacional",
    title: "Teléfonos de ayuda en el mundo",
    action: "Consultar por país",
    note: "Líneas de urgencias y apoyo emocional por país, con acceso a directorios internacionales.",
  },
  en: {
    label: "Urgent help · International",
    title: "Helplines around the world",
    action: "Find by country",
    note: "Emergency and emotional support lines by country, with access to international directories.",
  },
  fr: {
    label: "Aide urgente · International",
    title: "Lignes d’aide dans le monde",
    action: "Consulter par pays",
    note: "Numéros d’urgence et de soutien émotionnel par pays, avec accès à des annuaires internationaux.",
  },
} as const;

export default function EmergencyAccessSection() {
  const { currentLanguage } = useLanguageContext();
  const language = currentLanguage === "en" || currentLanguage === "fr" ? currentLanguage : "es";
  const content = emergencyCopy[language];

  return (
    <section
      aria-labelledby="emergency-access-title"
      className="border-y border-[#ead0cb] bg-[#fbf4f1] px-4 py-4 text-[#493b39] sm:py-5"
    >
      <Link
        href="/recursos?helplines=true"
        className="group mx-auto flex max-w-6xl flex-col gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a9362e] focus-visible:ring-offset-4 focus-visible:ring-offset-[#fbf4f1] sm:flex-row sm:items-center sm:justify-between sm:gap-6"
      >
        <div className="flex min-w-0 items-center gap-3.5">
          <span
            aria-hidden="true"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[#dca79d] bg-[#f6e6e1] text-[#a5362d]"
          >
            <Phone className="h-5 w-5" strokeWidth={2} />
          </span>
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-[0.68rem] font-bold uppercase tracking-[0.12em] text-[#a5362d]">
              <Globe aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
              {content.label}
            </p>
            <h2 id="emergency-access-title" className="mt-0.5 text-base font-semibold leading-tight tracking-[-0.02em] sm:text-lg">
              {content.title}
            </h2>
            <p className="mt-1 text-xs leading-snug text-[#78635e] sm:text-sm">{content.note}</p>
          </div>
        </div>
        <span
          className="inline-flex min-h-11 w-full shrink-0 items-center justify-center rounded-lg border border-[#bc594e] bg-[#a9362e] px-5 py-2.5 text-sm font-semibold text-white transition-colors group-hover:border-[#963027] group-hover:bg-[#963027] motion-reduce:transition-none sm:w-auto"
        >
          {content.action}
        </span>
      </Link>
    </section>
  );
}
