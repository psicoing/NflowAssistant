import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, Globe, X } from "lucide-react";
import { useLanguageContext } from "@/components/LanguageProvider";
import americaImg from "@assets/generated_images/continent_america_armchair.jpg";
import chinaImg from "@assets/generated_images/continent_china_armchair.jpg";
import asiaImg from "@assets/generated_images/continent_asia_armchair.jpg";
import russiaImg from "@assets/generated_images/continent_russia_armchair.jpg";
import africaImg from "@assets/generated_images/continent_africa_armchair.jpg";
import oceaniaImg from "@assets/generated_images/continent_oceania_armchair.jpg";

type Lang = "es" | "en" | "fr";

type ContinentFrame = {
  id: string;
  image: string;
  objectPosition: string;
  code: string;
  name: Record<Lang, string>;
  cities: Record<Lang, string>;
  caption: Record<Lang, string>;
  alt: Record<Lang, string>;
};

const frames: ContinentFrame[] = [
  {
    id: "china",
    image: chinaImg,
    objectPosition: "50% 34%",
    code: "01 · CHINA",
    name: { es: "China", en: "China", fr: "Chine" },
    cities: {
      es: "Pekín · Shanghái · Shenzhen · Chengdu",
      en: "Beijing · Shanghai · Shenzhen · Chengdu",
      fr: "Pékin · Shanghai · Shenzhen · Chengdu",
    },
    caption: {
      es: "Apoyo emocional en chino mandarín y más de 150 idiomas, disponible a cualquier hora.",
      en: "Emotional wellbeing support in Mandarin Chinese and over 150 languages, anytime.",
      fr: "Soutien émotionnel en chinois mandarin et plus de 150 langues, à toute heure.",
    },
    alt: {
      es: "Hombre chino sonriendo en un sillón de madera con tetera tradicional usando NUXA en su móvil",
      en: "Chinese man smiling in a wooden armchair with a traditional teapot using NUXA on his phone",
      fr: "Homme chinois souriant dans un fauteuil en bois avec une théière traditionnelle utilisant NUXA sur son téléphone",
    },
  },
  {
    id: "asia",
    image: asiaImg,
    objectPosition: "50% 34%",
    code: "02 · ASIA",
    name: { es: "Asia", en: "Asia", fr: "Asie" },
    cities: {
      es: "Tokio · Seúl · Singapur · Taipéi",
      en: "Tokyo · Seoul · Singapore · Taipei",
      fr: "Tokyo · Séoul · Singapour · Taipei",
    },
    caption: {
      es: "Un espacio sereno disponible en más de 150 idiomas, adaptado a cada cultura.",
      en: "A calm space available in over 150 languages, respectful of every culture.",
      fr: "Un espace apaisant disponible dans plus de 150 langues, adapté à chaque culture.",
    },
    alt: {
      es: "Mujer asiática sentada en un sillón de madera junto a paneles shoji usando NUXA en su móvil",
      en: "East Asian woman seated in a wooden armchair by shoji screens using NUXA on her phone",
      fr: "Femme asiatique assise dans un fauteuil en bois près de panneaux shoji utilisant NUXA sur son téléphone",
    },
  },
  {
    id: "russia",
    image: russiaImg,
    objectPosition: "50% 38%",
    code: "03 · RUSIA",
    name: { es: "Rusia", en: "Russia", fr: "Russie" },
    cities: {
      es: "Moscú · San Petersburgo · Kazán",
      en: "Moscow · Saint Petersburg · Kazan",
      fr: "Moscou · Saint-Pétersbourg · Kazan",
    },
    caption: {
      es: "Un refugio cálido en ruso y otros idiomas para conversar en calma cuando lo necesites.",
      en: "A warm space in Russian and other languages to talk calmly whenever you need.",
      fr: "Un espace chaleureux en russe et dans d'autres langues pour échanger au calme.",
    },
    alt: {
      es: "Mujer rusa sentada en un sillón verde oliva junto a un ventanal con abedules usando NUXA en su móvil",
      en: "Russian woman seated in an olive armchair by a birch-lined window using NUXA on her phone",
      fr: "Femme russe assise dans un fauteuil vert olive près d'une fenêtre bordée de bouleaux utilisant NUXA sur son téléphone",
    },
  },
  {
    id: "africa",
    image: africaImg,
    objectPosition: "50% 38%",
    code: "04 · ÁFRICA",
    name: { es: "África", en: "Africa", fr: "Afrique" },
    cities: {
      es: "Nairobi · Dakar · Ciudad del Cabo · Casablanca",
      en: "Nairobi · Dakar · Cape Town · Casablanca",
      fr: "Nairobi · Dakar · Le Cap · Casablanca",
    },
    caption: {
      es: "Bienestar emocional accesible 24/7 con calidez, privacidad y sin barreras.",
      en: "Accessible 24/7 emotional wellbeing with warmth, privacy and no barriers.",
      fr: "Bien-être émotionnel accessible 24h/24 avec chaleur, confidentialité et sans barrières.",
    },
    alt: {
      es: "Mujer africana sonriendo en un sillón tejido en un salón luminoso usando NUXA en su móvil",
      en: "African woman smiling in a woven armchair in a sunlit living room using NUXA on her phone",
      fr: "Femme africaine souriante dans un fauteuil tressé dans un salon lumineux utilisant NUXA sur son téléphone",
    },
  },
  {
    id: "oceania",
    image: oceaniaImg,
    objectPosition: "50% 36%",
    code: "05 · OCEANÍA",
    name: { es: "Oceanía", en: "Oceania", fr: "Océanie" },
    cities: {
      es: "Sídney · Melbourne · Auckland · Pacífico",
      en: "Sydney · Melbourne · Auckland · Pacific",
      fr: "Sydney · Melbourne · Auckland · Pacifique",
    },
    caption: {
      es: "Siempre despierto en cualquier huso horario para acompañarte cuando lo necesites.",
      en: "Always awake in every time zone to support you whenever you need.",
      fr: "Toujours disponible dans chaque fuseau horaire pour vous accompagner à tout moment.",
    },
    alt: {
      es: "Hombre de Oceanía relajado en un sillón de lino junto a una terraza costera usando NUXA en su móvil",
      en: "Oceania man relaxing in a linen armchair by a coastal terrace using NUXA on his phone",
      fr: "Homme d'Océanie détendu dans un fauteuil en lin près d'une terrasse côtière utilisant NUXA sur son téléphone",
    },
  },
  {
    id: "america",
    image: americaImg,
    objectPosition: "50% 36%",
    code: "06 · LATINOAMÉRICA",
    name: { es: "América Latina", en: "Latin America", fr: "Amérique latine" },
    cities: {
      es: "México · Colombia · Argentina · Brasil",
      en: "Mexico · Colombia · Argentina · Brazil",
      fr: "Mexique · Colombie · Argentine · Brésil",
    },
    caption: {
      es: "Acompañamiento cercano en español y portugués desde cualquier hogar.",
      en: "Warm emotional support in Spanish and Portuguese from any home.",
      fr: "Un soutien chaleureux en espagnol et en portugais, depuis chez soi.",
    },
    alt: {
      es: "Hombre latinoamericano relajado en un sillón de cuero usando NUXA en su móvil",
      en: "Latin American man relaxing in a leather armchair using NUXA on his phone",
      fr: "Homme latino-américain détendu dans un fauteuil en cuir utilisant NUXA sur son téléphone",
    },
  },
];

const uiCopy: Record<
  Lang,
  {
    stripLabel: string;
    viewFrame: string;
    close: string;
    prev: string;
    next: string;
  }
> = {
  es: {
    stripLabel: "NUXA en los 5 continentes · Toca un fotograma",
    viewFrame: "Ampliar",
    close: "Cerrar",
    prev: "Anterior",
    next: "Siguiente",
  },
  en: {
    stripLabel: "NUXA across 5 continents · Tap a frame",
    viewFrame: "Expand",
    close: "Close",
    prev: "Previous",
    next: "Next",
  },
  fr: {
    stripLabel: "NUXA sur les 5 continents · Touchez une image",
    viewFrame: "Agrandir",
    close: "Fermer",
    prev: "Précédent",
    next: "Suivant",
  },
};

const sprocketStyle: React.CSSProperties = {
  backgroundImage:
    "repeating-linear-gradient(90deg, rgba(226, 236, 228, 0.24) 0 10px, transparent 10px 24px)",
};

export default function ContinentsFilmstripSection({ embedded = false }: { embedded?: boolean }) {
  const { currentLanguage } = useLanguageContext();
  const lang: Lang =
    currentLanguage === "en" || currentLanguage === "fr" ? currentLanguage : "es";
  const t = uiCopy[lang];

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight") setActiveIndex((i) => (i === null ? null : (i + 1) % frames.length));
      if (e.key === "ArrowLeft")
        setActiveIndex((i) => (i === null ? null : (i - 1 + frames.length) % frames.length));
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex]);

  const scrollStrip = (direction: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * Math.max(180, el.clientWidth * 0.65), behavior: "smooth" });
  };

  const activeFrame = activeIndex !== null ? frames[activeIndex] : null;

  const Wrapper = embedded ? "div" : "section";

  return (
    <Wrapper
      aria-label={t.stripLabel}
      className={
        embedded
          ? "relative mt-4 w-full max-w-2xl overflow-hidden rounded-xl border border-[#233633] bg-[#0d1514] text-[#eef4ee] shadow-sm select-none"
          : "relative w-full bg-[#0d1514] text-[#eef4ee] border-y border-[#233633] select-none"
      }
      data-testid="section-continents-filmstrip"
    >
      {/* Top cinema filmstrip rail */}
      <div className="flex items-center justify-between gap-2 px-2.5 py-1 border-b border-white/10">
        <div className="flex items-center gap-1.5 min-w-0">
          <Globe className="h-3 w-3 shrink-0 text-[#9ec8b2]" aria-hidden="true" />
          <span className="truncate text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.14em] text-[#c3d8d1]">
            {t.stripLabel}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => scrollStrip(-1)}
            aria-label={t.prev}
            className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#d6e69a] hover:bg-white/15 cursor-pointer"
          >
            <ChevronLeft className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => scrollStrip(1)}
            aria-label={t.next}
            className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#d6e69a] hover:bg-white/15 cursor-pointer"
          >
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Subtle sprocket perforation line top */}
      <div className="h-[3px] w-full opacity-70" style={sprocketStyle} aria-hidden="true" />

      <style>{`
        .nuxa-filmstrip-scroll {
          scrollbar-width: thin;
          scrollbar-color: #9ec8b2 #162321;
        }
        .nuxa-filmstrip-scroll::-webkit-scrollbar {
          height: 7px;
        }
        .nuxa-filmstrip-scroll::-webkit-scrollbar-track {
          background: #162321;
        }
        .nuxa-filmstrip-scroll::-webkit-scrollbar-thumb {
          background: #7da892;
          border-radius: 999px;
          border: 1px solid #162321;
        }
        .nuxa-filmstrip-scroll::-webkit-scrollbar-thumb:hover {
          background: #d6e69a;
        }
      `}</style>

      {/* Narrow & wide interactive cinematic strip with visible scrollbar */}
      <div
        ref={scrollerRef}
        className="nuxa-filmstrip-scroll flex gap-1.5 overflow-x-scroll snap-x snap-mandatory px-1.5 py-1.5"
        onMouseLeave={() => setHoveredId(null)}
      >
        {frames.map((frame, idx) => {
          const isHovered = hoveredId === frame.id;
          const isDimmed = hoveredId !== null && !isHovered;
          return (
            <button
              key={frame.id}
              type="button"
              onMouseEnter={() => setHoveredId(frame.id)}
              onFocus={() => setHoveredId(frame.id)}
              onBlur={() => setHoveredId(null)}
              onClick={() => setActiveIndex(idx)}
              className={
                embedded
                  ? "group relative h-[80px] sm:h-[90px] w-[148px] sm:w-[168px] shrink-0 snap-start overflow-hidden rounded-[5px] border border-white/15 text-left transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d6e69a] cursor-pointer"
                  : "group relative h-[96px] sm:h-[110px] md:h-[122px] w-[72vw] sm:w-[46vw] md:w-[34vw] lg:w-[30vw] shrink-0 snap-start overflow-hidden rounded-[6px] border border-white/15 text-left transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d6e69a] cursor-pointer"
              }
              data-testid={`filmstrip-frame-${frame.id}`}
            >
              <img
                src={frame.image}
                alt={frame.alt[lang]}
                loading="lazy"
                style={{ objectPosition: frame.objectPosition }}
                className={`h-full w-full object-cover transition-all duration-300 ease-out ${
                  isHovered ? "scale-[1.04] brightness-105" : isDimmed ? "brightness-[0.7]" : "brightness-[0.92]"
                }`}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/82 via-black/20 to-transparent"
              />

              {/* Film frame code top-left */}
              <span className="pointer-events-none absolute left-1.5 top-1 rounded bg-black/60 px-1 py-0.5 font-mono text-[8px] tracking-[0.1em] text-[#d6e69a] backdrop-blur-xs">
                {frame.code}
              </span>

              {/* Expand icon top-right on hover */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-1.5 top-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-black/50 text-white/85 opacity-80 transition-opacity group-hover:opacity-100"
              >
                <Expand className="h-2.5 w-2.5" />
              </span>

              {/* Bottom caption */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 px-2 pb-1 pt-3">
                <div className="flex items-baseline justify-between gap-1">
                  <span className="truncate text-[11px] sm:text-xs font-semibold tracking-tight text-white">
                    {frame.name[lang]}
                  </span>
                </div>
                <p className="truncate text-[9px] text-[#d3e2da]/90">
                  {frame.cities[lang]}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Subtle sprocket perforation line bottom */}
      <div className="h-[3px] w-full opacity-70" style={sprocketStyle} aria-hidden="true" />

      {/* Interactive Cinema Lightbox */}
      {activeFrame && activeIndex !== null && (
        <div
          role="presentation"
          onClick={() => setActiveIndex(null)}
          className="fixed inset-0 z-[99998] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          data-testid="filmstrip-lightbox"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="filmstrip-lightbox-title"
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-white/15 bg-[#101c1a] text-white shadow-2xl"
          >
            <div className="relative aspect-[4/3] sm:aspect-[16/10] w-full bg-black">
              <img
                src={activeFrame.image}
                alt={activeFrame.alt[lang]}
                style={{ objectPosition: activeFrame.objectPosition }}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label={t.close}
                className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/65 text-white hover:bg-black/85 transition-colors"
                data-testid="filmstrip-lightbox-close"
              >
                <X className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={() => setActiveIndex((activeIndex - 1 + frames.length) % frames.length)}
                aria-label={t.prev}
                className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/85 transition-colors"
                data-testid="filmstrip-lightbox-prev"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setActiveIndex((activeIndex + 1) % frames.length)}
                aria-label={t.next}
                className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/85 transition-colors"
                data-testid="filmstrip-lightbox-next"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] tracking-[0.14em] text-[#d6e69a]">
                  {activeFrame.code}
                </span>
                <span className="text-xs text-[#a9c2b8]">{activeFrame.cities[lang]}</span>
              </div>
              <h3 id="filmstrip-lightbox-title" className="mt-1 text-xl font-semibold text-white">
                {activeFrame.name[lang]}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#c9dad3]">
                {activeFrame.caption[lang]}
              </p>

              <div className="mt-4 flex items-center gap-2">
                {frames.map((f, idx) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                      idx === activeIndex
                        ? "bg-[#d6e69a] text-[#122624]"
                        : "bg-white/10 text-[#c9dad3] hover:bg-white/20"
                    }`}
                  >
                    {f.name[lang]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </Wrapper>
  );
}
