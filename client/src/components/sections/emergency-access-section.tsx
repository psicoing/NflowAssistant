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
          title={content.action}
          className="flex shrink-0 flex-col items-center gap-1.5 self-center px-3 py-1 text-center text-xs font-semibold text-[#245a57]"
        >
          <span
            aria-hidden="true"
            className="relative block h-16 w-16 overflow-hidden rounded-full border border-[#94c9cb] bg-[radial-gradient(circle_at_30%_25%,#a8e7ed_0%,#368caa_48%,#123f59_100%)] shadow-[inset_-7px_-5px_12px_rgba(5,33,52,0.4),0_4px_12px_rgba(27,83,86,0.18)] transition-transform duration-200 group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none"
          >
            <svg viewBox="0 0 100 100" className="h-full w-full" fill="none">
              <path d="M15 14 29 8 40 14 39 23 31 28 35 36 28 43 21 40 18 32 10 29 7 20ZM28 44 39 48 44 58 39 69 35 79 29 86 27 74 23 63 24 53Z" fill="#a6c88b" />
              <path d="M52 18 63 13 71 16 74 23 85 22 94 31 96 42 86 44 78 39 72 43 66 36 60 37 54 31 48 29 48 23ZM53 38 65 38 72 48 68 60 61 73 54 67 50 55 46 46ZM80 72 90 69 97 78 91 84 81 82Z" fill="#b5d49b" />
              <path d="M6 50H94M12 28Q50 40 88 28M12 72Q50 60 88 72M50 3C24 25 24 75 50 97M50 3C76 25 76 75 50 97" stroke="#e0f3ec" strokeWidth=".7" opacity=".35" />
              <ellipse cx="33" cy="22" rx="19" ry="8" transform="rotate(-35 33 22)" fill="white" opacity=".2" />
            </svg>
          </span>
          <span>{content.action}</span>
        </span>
      </Link>
    </section>
  );
}
