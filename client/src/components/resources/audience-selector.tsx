import { useState } from "react";
import { useLocation } from "wouter";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  GraduationCap,
  Heart,
  Smile,
} from "lucide-react";
import { useLanguageContext } from "@/components/LanguageProvider";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Need, ResourceAction } from "./resource-catalogue";

type AudienceLang = "es" | "en" | "fr";

type AudienceId =
  | "kids_families"
  | "teens"
  | "adults"
  | "students"
  | "workers"
  | "business";

interface AudienceCategory {
  id: AudienceId;
  icon: typeof Heart;
  title: string;
  description: string;
  statusLabel?: string;
  accentBg: string;
  accentText: string;
  action:
    | { type: "resource"; target: ResourceAction }
    | { type: "route"; path: string }
    | { type: "need"; need: Need }
    | {
        type: "info";
        status: string;
        details: string;
        availableLinks: { label: string; path?: string; resource?: ResourceAction }[];
      };
}

const selectorCopy: Record<
  AudienceLang,
  {
    eyebrow: string;
    title: string;
    subtitle: string;
    availableNowLabel: string;
    categories: AudienceCategory[];
  }
> = {
  es: {
    eyebrow: "PERFILES Y ETAPAS",
    title: "¿PARA QUIÉN BUSCAS RECURSOS?",
    subtitle:
      "Encuentra orientación y herramientas adaptadas a tu etapa, tus necesidades y tu actividad.",
    availableNowLabel: "Recursos ya disponibles relacionados:",
    categories: [
      {
        id: "kids_families",
        icon: Smile,
        title: "NIÑOS Y FAMILIAS",
        description:
          "Desarrollo infantil, lenguaje, lectura, razonamiento, aprendizaje y orientación para padres.",
        accentBg: "bg-[#e7f5ee]",
        accentText: "text-[#175553]",
        action: { type: "resource", target: "nuxa-kids" },
      },
      {
        id: "teens",
        icon: GraduationCap,
        title: "ADOLESCENTES",
        description:
          "Secundaria, autoconocimiento, organización, atención, técnicas de estudio y acompañamiento educativo.",
        accentBg: "bg-[#e7f2f5]",
        accentText: "text-[#164b5c]",
        action: { type: "route", path: "/secondary" },
      },
      {
        id: "adults",
        icon: Heart,
        title: "ADULTOS",
        description:
          "Bienestar emocional, autoconocimiento, orientación personal y herramientas para afrontar situaciones cotidianas.",
        accentBg: "bg-[#f8eee9]",
        accentText: "text-[#804231]",
        action: { type: "need", need: "Entender emociones" },
      },
      {
        id: "students",
        icon: BookOpen,
        title: "ESTUDIANTES",
        description:
          "Técnicas de estudio, memoria, concentración, planificación, aprendizaje y rendimiento académico.",
        accentBg: "bg-[#eef1f8]",
        accentText: "text-[#2a4275]",
        action: {
          type: "info",
          status: "Espacio universitario gratuito en preparación · Ya disponible para Secundaria y NUXA AI",
          details:
            "Estamos preparando un espacio gratuito específico para estudiantes universitarios y de formación superior con guías de memoria, concentración y planificación. Mientras tanto, ya puedes utilizar estos recursos activos:",
          availableLinks: [
            { label: "Abrir NUXA SECONDARY (técnicas de estudio y planificación)", path: "/secondary" },
            { label: "Explorar NUXA AI (trabajos, estudios y revistas científicas)", path: "/nuxa-ai" },
          ],
        },
      },
      {
        id: "workers",
        icon: Briefcase,
        title: "TRABAJADORES",
        description:
          "Orientación laboral, comunicación, desarrollo profesional, relaciones en el trabajo y gestión de situaciones laborales.",
        accentBg: "bg-[#eef5ea]",
        accentText: "text-[#2b5b3c]",
        action: { type: "need", need: "Bienestar laboral" },
      },
      {
        id: "business",
        icon: Building2,
        title: "EMPRESARIOS",
        description:
          "Orientación para empresas, gestión de personas, liderazgo, comunicación, selección y desarrollo de equipos.",
        accentBg: "bg-[#f6f1e4]",
        accentText: "text-[#735216]",
        action: {
          type: "info",
          status: "Caja de herramientas gratuita para dirección en preparación · Programas corporativos activos",
          details:
            "El módulo gratuito dedicado a liderazgo, comunicación directiva y desarrollo de equipos está en preparación. Ya puedes consultar nuestros recursos laborales activos y programas para empresas:",
          availableLinks: [
            { label: "Autochequeo ISO 45003 (bienestar psicosocial)", resource: "iso-check" },
            { label: "Programas NUXA para empresas", path: "/empresa-privada" },
          ],
        },
      },
    ],
  },
  en: {
    eyebrow: "PROFILES & LIFE STAGES",
    title: "WHO ARE YOU LOOKING FOR RESOURCES FOR?",
    subtitle:
      "Find guidance and tools tailored to your stage of life, your needs, and your daily activity.",
    availableNowLabel: "Related resources already available:",
    categories: [
      {
        id: "kids_families",
        icon: Smile,
        title: "CHILDREN & FAMILIES",
        description:
          "Child development, language, reading, reasoning, learning, and parent guidance.",
        accentBg: "bg-[#e7f5ee]",
        accentText: "text-[#175553]",
        action: { type: "resource", target: "nuxa-kids" },
      },
      {
        id: "teens",
        icon: GraduationCap,
        title: "TEENS",
        description:
          "Secondary school, self-awareness, organization, focus, study skills, and educational support.",
        accentBg: "bg-[#e7f2f5]",
        accentText: "text-[#164b5c]",
        action: { type: "route", path: "/secondary" },
      },
      {
        id: "adults",
        icon: Heart,
        title: "ADULTS",
        description:
          "Emotional wellbeing, self-understanding, personal guidance, and everyday coping tools.",
        accentBg: "bg-[#f8eee9]",
        accentText: "text-[#804231]",
        action: { type: "need", need: "Entender emociones" },
      },
      {
        id: "students",
        icon: BookOpen,
        title: "STUDENTS",
        description:
          "Study techniques, memory, concentration, planning, learning strategies, and academic performance.",
        accentBg: "bg-[#eef1f8]",
        accentText: "text-[#2a4275]",
        action: {
          type: "info",
          status: "Dedicated higher-ed free hub in preparation · Active tools already available",
          details:
            "We are preparing a dedicated free hub for university and higher-education students. Meanwhile, you can already use these live modules:",
          availableLinks: [
            { label: "Open NUXA SECONDARY (study skills & planning)", path: "/secondary" },
            { label: "Explore NUXA AI (academic papers & journals)", path: "/nuxa-ai" },
          ],
        },
      },
      {
        id: "workers",
        icon: Briefcase,
        title: "WORKERS",
        description:
          "Workplace guidance, communication, professional growth, work relationships, and stress management.",
        accentBg: "bg-[#eef5ea]",
        accentText: "text-[#2b5b3c]",
        action: { type: "need", need: "Bienestar laboral" },
      },
      {
        id: "business",
        icon: Building2,
        title: "BUSINESS LEADERS",
        description:
          "Guidance for companies, people management, leadership, communication, hiring, and team development.",
        accentBg: "bg-[#f6f1e4]",
        accentText: "text-[#735216]",
        action: {
          type: "info",
          status: "Free leadership toolkit in preparation · Corporate solutions live",
          details:
            "The dedicated free toolkit for leadership and team development is in preparation. You can already explore our live workplace resources:",
          availableLinks: [
            { label: "ISO 45003 Workplace Self-Check", resource: "iso-check" },
            { label: "NUXA Corporate Programs", path: "/empresa-privada" },
          ],
        },
      },
    ],
  },
  fr: {
    eyebrow: "PROFILS ET ÉTAPES DE VIE",
    title: "POUR QUI CHERCHEZ-VOUS DES RESSOURCES ?",
    subtitle:
      "Trouvez des repères et des outils adaptés à votre étape de vie, vos besoins et votre activité.",
    availableNowLabel: "Ressources déjà disponibles :",
    categories: [
      {
        id: "kids_families",
        icon: Smile,
        title: "ENFANTS ET FAMILLES",
        description:
          "Développement de l'enfant, langage, lecture, raisonnement, apprentissage et orientation parentale.",
        accentBg: "bg-[#e7f5ee]",
        accentText: "text-[#175553]",
        action: { type: "resource", target: "nuxa-kids" },
      },
      {
        id: "teens",
        icon: GraduationCap,
        title: "ADOLESCENTS",
        description:
          "Collège/lycée, connaissance de soi, organisation, attention, méthodes d'étude et accompagnement.",
        accentBg: "bg-[#e7f2f5]",
        accentText: "text-[#164b5c]",
        action: { type: "route", path: "/secondary" },
      },
      {
        id: "adults",
        icon: Heart,
        title: "ADULTES",
        description:
          "Bien-être émotionnel, connaissance de soi, orientation personnelle et outils du quotidien.",
        accentBg: "bg-[#f8eee9]",
        accentText: "text-[#804231]",
        action: { type: "need", need: "Entender emociones" },
      },
      {
        id: "students",
        icon: BookOpen,
        title: "ÉTUDIANTS",
        description:
          "Techniques d'étude, mémoire, concentration, planification et réussite académique.",
        accentBg: "bg-[#eef1f8]",
        accentText: "text-[#2a4275]",
        action: {
          type: "info",
          status: "Espace universitaire gratuit en préparation · Outils déjà actifs",
          details:
            "Nous préparons un espace gratuit dédié aux étudiants du supérieur. En attendant, vous pouvez déjà utiliser ces modules actifs :",
          availableLinks: [
            { label: "Ouvrir NUXA SECONDARY (méthodes et planification)", path: "/secondary" },
            { label: "Découvrir NUXA AI (travaux et revues scientifiques)", path: "/nuxa-ai" },
          ],
        },
      },
      {
        id: "workers",
        icon: Briefcase,
        title: "TRAVAILLEURS",
        description:
          "Orientation professionnelle, communication, relations au travail et gestion des situations pro.",
        accentBg: "bg-[#eef5ea]",
        accentText: "text-[#2b5b3c]",
        action: { type: "need", need: "Bienestar laboral" },
      },
      {
        id: "business",
        icon: Building2,
        title: "DIRIGEANTS ET ENTREPRISES",
        description:
          "Orientation pour entreprises, gestion d'équipes, leadership, communication et développement.",
        accentBg: "bg-[#f6f1e4]",
        accentText: "text-[#735216]",
        action: {
          type: "info",
          status: "Boîte à outils dirigeants en préparation · Programmes entreprises actifs",
          details:
            "L'espace gratuit dédié au leadership et au développement d'équipes est en cours de préparation. Vous pouvez déjà consulter nos ressources actives :",
          availableLinks: [
            { label: "Auto-évaluation ISO 45003", resource: "iso-check" },
            { label: "Programmes NUXA Entreprises", path: "/empresa-privada" },
          ],
        },
      },
    ],
  },
};

export function AudienceSelector({
  onOpenResource,
  onSelectNeed,
}: {
  onOpenResource: (action: ResourceAction) => void;
  onSelectNeed: (need: Need) => void;
}) {
  const { currentLanguage } = useLanguageContext();
  const [, setLocation] = useLocation();
  const lang: AudienceLang =
    currentLanguage === "en" || currentLanguage === "fr" ? currentLanguage : "es";
  const copy = selectorCopy[lang];

  const [infoCategory, setInfoCategory] = useState<AudienceCategory | null>(null);

  const handleCardClick = (cat: AudienceCategory) => {
    if (cat.action.type === "resource") {
      onOpenResource(cat.action.target);
      return;
    }
    if (cat.action.type === "route") {
      setLocation(cat.action.path);
      return;
    }
    if (cat.action.type === "need") {
      onSelectNeed(cat.action.need);
      return;
    }
    setInfoCategory(cat);
  };

  return (
    <section
      aria-labelledby="audience-selector-heading"
      className="mb-9"
      data-testid="section-audience-selector"
    >
      <div className="mb-5 text-center sm:text-left">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#55776a]">
          {copy.eyebrow}
        </p>
        <h2
          id="audience-selector-heading"
          className="mt-1 text-xl font-bold tracking-tight text-[#143d3c] sm:text-2xl"
        >
          {copy.title}
        </h2>
        <p className="mt-1 text-sm text-[#4e6a66] sm:text-base">{copy.subtitle}</p>
      </div>

      {/* 2 columns on mobile, 3 columns on desktop; entire card clickable */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {copy.categories.map((cat) => {
          const Icon = cat.icon;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCardClick(cat)}
              data-testid={`audience-card-${cat.id}`}
              className="group flex flex-col items-start rounded-2xl border border-[#cde0d6] bg-white/95 p-3.5 text-left shadow-2xs transition-all hover:-translate-y-0.5 hover:border-[#557d65] hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174f50] sm:p-5 cursor-pointer"
            >
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-xl sm:h-10 sm:w-10 ${cat.accentBg} ${cat.accentText}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-3 text-xs font-bold tracking-wide text-[#143d3c] sm:text-sm">
                {cat.title}
              </h3>
              <p className="mt-1.5 line-clamp-4 text-[11px] leading-relaxed text-[#526d69] sm:text-xs">
                {cat.description}
              </p>
              <span className="mt-auto pt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-[#175553] group-hover:translate-x-0.5 transition-transform">
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </button>
          );
        })}
      </div>

      {/* Honest availability dialog for categories whose dedicated free module is in preparation */}
      <Dialog open={Boolean(infoCategory)} onOpenChange={(open) => !open && setInfoCategory(null)}>
        <DialogContent className="sm:max-w-md border-[#cbded6] bg-[#fafcf8] text-[#173e3d]">
          {infoCategory && infoCategory.action.type === "info" && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-lg font-bold text-[#143d3c]">
                  <infoCategory.icon className="h-5 w-5 text-[#174f50]" aria-hidden="true" />
                  {infoCategory.title}
                </DialogTitle>
                <DialogDescription className="text-xs font-semibold text-[#2d665b]">
                  {infoCategory.action.status}
                </DialogDescription>
              </DialogHeader>
              <p className="text-sm leading-relaxed text-[#4a6662]">
                {infoCategory.action.details}
              </p>
              <div className="mt-2 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#55746e]">
                  {copy.availableNowLabel}
                </p>
                {infoCategory.action.availableLinks.map((lnk) => (
                  <button
                    key={lnk.label}
                    type="button"
                    onClick={() => {
                      setInfoCategory(null);
                      if (lnk.path) setLocation(lnk.path);
                      else if (lnk.resource) onOpenResource(lnk.resource);
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded-xl border border-[#c8ded2] bg-white px-4 py-3 text-left text-sm font-semibold text-[#143d3c] transition-colors hover:bg-[#edf6f1] cursor-pointer"
                  >
                    <span>{lnk.label}</span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#174f50]" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
