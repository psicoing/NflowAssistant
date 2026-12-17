import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import PsychologySeal from "@/components/ui/psychology-seal";
import { trackEvent } from "@/lib/analytics";

const SLIDES = [
  {
    lang: "ES",
    title: "NUXA",
    tagline: "Un psicólogo en tu bolsillo",
    subtitle: "Tu app de salud mental y riesgos laborales",
    cta: "Pruébala gratis y sin tarjeta",
    aiLabel: "NUXA AI · NEURO-PSI",
    aiMeta: "20 €/mes · 130 preguntas",
    phoneLabel: "Asistente comercial de IA",
    phoneDescription: "Información sobre NUXA",
  },
  {
    lang: "EN",
    title: "NUXA",
    tagline: "A psychologist in your pocket",
    subtitle: "Your mental health & workplace wellbeing app",
    cta: "Try it free, no card required",
    aiLabel: "NUXA AI · NEURO-PSI",
    aiMeta: "€20/mo · 130 questions",
    phoneLabel: "AI sales assistant",
    phoneDescription: "Information about NUXA",
  },
  {
    lang: "FR",
    title: "NUXA",
    tagline: "Un psychologue dans votre poche",
    subtitle: "Votre application de santé mentale et de risques psychosociaux",
    cta: "Essayez-la gratuitement, sans carte",
    aiLabel: "NUXA AI · NEURO-PSI",
    aiMeta: "20 €/mois · 130 questions",
    phoneLabel: "Assistant commercial IA",
    phoneDescription: "Informations sur NUXA",
  },
];

const TOTAL_DURATION_MS = 12000;
const SLIDE_DURATION_MS = TOTAL_DURATION_MS / SLIDES.length;
const NUXA_VOICE_PHONE = "+17817822371";
const NUXA_VOICE_PHONE_DISPLAY = "+1 781 782 2371";

export default function SplashScreen({
  onFinish,
  onNavigate,
}: {
  onFinish: () => void;
  onNavigate?: (path: string) => void;
}) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [fadingOut, setFadingOut] = useState(false);
  const onFinishRef = useRef(onFinish);
  useEffect(() => { onFinishRef.current = onFinish; });

  useEffect(() => {
    const slideInterval = setInterval(() => {
      setActiveSlide((prev) => Math.min(prev + 1, SLIDES.length - 1));
    }, SLIDE_DURATION_MS);

    const fadeTimeout = setTimeout(() => {
      setFadingOut(true);
    }, TOTAL_DURATION_MS - 400);

    const finishTimeout = setTimeout(() => {
      onFinishRef.current();
    }, TOTAL_DURATION_MS);

    return () => {
      clearInterval(slideInterval);
      clearTimeout(fadeTimeout);
      clearTimeout(finishTimeout);
    };
  }, []); // empty deps — timers start once and are never reset

  const slide = SLIDES[activeSlide];

  return (
    <div
      className={`fixed inset-0 z-[9999] flex flex-col items-center overflow-y-auto bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 px-4 py-7 transition-opacity duration-400 ${
        fadingOut ? "opacity-0" : "opacity-100"
      }`}
      role="status"
      aria-live="polite"
    >
      <div className="my-auto flex w-full shrink-0 flex-col items-center">
      <p key={`tagline-${activeSlide}`} className="mb-5 max-w-md px-6 text-center font-serif text-base sm:text-lg font-normal italic leading-relaxed tracking-[0.025em] text-indigo-100/95 animate-in fade-in duration-500">
        {slide.tagline}
      </p>
      <div className="mb-4 flex items-center gap-2.5 sm:mb-5">
        {[
          { code: "eu", label: "Unión Europea" },
          { code: "gb", label: "Reino Unido" },
          { code: "us", label: "Estados Unidos" },
          { code: "ca", label: "Canadá" },
        ].map((flag) => (
          <img
            key={flag.code}
            src={`https://flagcdn.com/w40/${flag.code}.png`}
            srcSet={`https://flagcdn.com/w80/${flag.code}.png 2x`}
            alt={flag.label}
            title={flag.label}
            className="w-8 h-6 object-cover rounded-sm shadow-md ring-1 ring-white/20"
          />
        ))}
      </div>

      <div className="mb-4 flex items-center gap-6 sm:mb-5">
        <div className="flex items-center gap-3">
          <img src="/favicon.png" alt="NUXA" className="w-14 h-14 rounded-2xl shadow-lg shadow-indigo-500/30" />
          <img src="/icon-boy.png" alt="NUXA" className="w-14 h-14 rounded-2xl shadow-lg shadow-indigo-500/30" />
        </div>
        {/* Official credential seal */}
        <div translate="no" lang="en" className="opacity-90">
          <PsychologySeal size={90} />
        </div>
      </div>

      <div key={activeSlide} className="max-w-lg px-3 text-center animate-in fade-in duration-500">
        <span className="inline-block text-[11px] font-semibold tracking-widest text-indigo-300 bg-indigo-500/10 border border-indigo-400/20 rounded-full px-3 py-1 mb-4">
          {slide.lang}
        </span>
        <h1 className="text-4xl font-bold text-white mb-3 tracking-tight">{slide.title}</h1>
        <p className="text-slate-300 text-base sm:text-lg leading-relaxed mb-4">{slide.subtitle}</p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <Link
            href="/prueba-gratis"
            onClick={(e) => {
              trackEvent("free_trial_cta_clicked", {
                language: slide.lang.toLowerCase(),
                placement: "splash",
              });
              if (onNavigate) {
                e.preventDefault();
                onNavigate("/prueba-gratis");
              }
            }}
            className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-5 py-2.5 text-sm sm:text-base font-semibold text-white shadow-lg shadow-indigo-500/25 transition-transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:ring-offset-2 focus:ring-offset-slate-950"
          >
            {slide.cta}
          </Link>
          <Link
            href="/nuxa-ai"
            onClick={(e) => {
              trackEvent("nuxa_ai_cta_clicked", {
                language: slide.lang.toLowerCase(),
                placement: "splash",
              });
              if (onNavigate) {
                e.preventDefault();
                onNavigate("/nuxa-ai");
              }
            }}
            className="inline-flex flex-col items-center justify-center rounded-xl border border-[#9ec8b2]/65 bg-[#143737]/90 px-4 py-2 text-center shadow-[0_0_16px_rgba(158,200,178,0.22)] transition-all hover:-translate-y-0.5 hover:border-[#d6e69a] hover:bg-[#194747] focus:outline-none focus:ring-2 focus:ring-[#d6e69a] focus:ring-offset-2 focus:ring-offset-slate-950"
            data-testid="button-splash-nuxa-ai"
          >
            <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold tracking-wide text-[#d6e69a]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#d6e69a]" aria-hidden="true" />
              {slide.aiLabel}
            </span>
            <span className="text-[11px] font-medium text-[#d7e6de]">
              {slide.aiMeta}
            </span>
          </Link>
        </div>
        <a
          href={`tel:${NUXA_VOICE_PHONE}`}
          onClick={() =>
            trackEvent("splash_phone_cta_clicked", {
              language: slide.lang.toLowerCase(),
              placement: "splash",
            })
          }
          aria-label={`${slide.phoneLabel}. ${slide.phoneDescription}: ${NUXA_VOICE_PHONE_DISPLAY}`}
          className="mt-3 inline-flex items-center gap-2 rounded-xl border border-cyan-400/70 bg-slate-950/70 px-4 py-2 text-sm font-semibold text-cyan-100 shadow-[0_0_14px_rgba(34,211,238,0.22)] transition-colors hover:border-cyan-300 hover:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-300 focus:ring-offset-2 focus:ring-offset-slate-950"
        >
          <span aria-hidden="true">☎</span>
          <span>
            <span className="block text-[11px] font-medium uppercase tracking-wide text-cyan-300/80">
              {slide.phoneLabel}
            </span>
            <span className="block text-xs font-normal text-cyan-100">
              {slide.phoneDescription}
            </span>
            <span className="block text-base tracking-wide" dir="ltr">
              {NUXA_VOICE_PHONE_DISPLAY}
            </span>
          </span>
        </a>
      </div>

      <div className="mt-5 flex shrink-0 gap-2">
        {SLIDES.map((_, i) => (
          <div
            key={i}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              i === activeSlide ? "w-8 bg-indigo-400" : "w-1.5 bg-white/20"
            }`}
          />
        ))}
      </div>
      </div>
    </div>
  );
}

export function isInPreviewWebview() {
  try {
    // Replit can render the preview as a top-level dev page or as an iframe.
    // DEV covers both forms; the frame check also keeps embedded previews fresh
    // when they are served outside the Vite development host.
    return import.meta.env.DEV || window.self !== window.top;
  } catch {
    return true;
  }
}

const LS_KEY = "nuxa-splash-v2";      // localStorage — usuarios con cuenta
const SS_KEY = "nuxa-splash-session";  // sessionStorage — esta pestaña

export function hasSplashBeenShown() {
  try {
    // En el WebView/preview se fuerza el flujo completo para poder revisar
    // y mejorar el splash sin repetirlo en cada recarga.
    if (isInPreviewWebview()) return false;

    // Si ya se mostró en esta sesión de pestaña → no volver a mostrar
    if (sessionStorage.getItem(SS_KEY) === "1") return true;
    // Si el usuario tiene cuenta y ya lo vio → no volver a mostrar
    if (localStorage.getItem(LS_KEY) === "1") return true;
    return false;
  } catch {
    return false;
  }
}

export function markSplashShown(isAuthenticated = false) {
  try {
    sessionStorage.setItem(SS_KEY, "1"); // siempre: evita re-splash por recarga
    if (isAuthenticated) localStorage.setItem(LS_KEY, "1"); // permanente solo si tiene cuenta
  } catch {}
}
