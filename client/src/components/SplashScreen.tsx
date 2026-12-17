import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import PsychologySeal from "@/components/ui/psychology-seal";
import { trackEvent } from "@/lib/analytics";

const SLIDES = [
  {
    lang: "ES",
    title: "NUXA",
    tagline: "Un psicólogo en tu bolsillo",
    priceHint: "Desde 2,99 €/mes",
    subtitle: "Apoyo emocional diario y bienestar laboral 24/7",
    cta: "Pruébala gratis y sin tarjeta",
    aiLabel: "NUXA AI",
    aiBadge: "NEURO-PSI",
    aiSubtitle: "IA avanzada de psicología: estudiantes, psicólogos, trabajos y ciencia",
    aiMeta: "Entrar · 20 €/mes (130 preguntas)",
    phoneLabel: "Asistente comercial de IA",
    phoneDescription: "Información sobre NUXA",
  },
  {
    lang: "EN",
    title: "NUXA",
    tagline: "A psychologist in your pocket",
    priceHint: "From €2.99/mo",
    subtitle: "Daily emotional support & workplace wellbeing 24/7",
    cta: "Try it free, no card required",
    aiLabel: "NUXA AI",
    aiBadge: "NEURO-PSI",
    aiSubtitle: "Advanced psychology AI: students, psychologists, papers & science",
    aiMeta: "Enter · €20/mo (130 questions)",
    phoneLabel: "AI sales assistant",
    phoneDescription: "Information about NUXA",
  },
  {
    lang: "FR",
    title: "NUXA",
    tagline: "Un psychologue dans votre poche",
    priceHint: "Dès 2,99 €/mois",
    subtitle: "Soutien émotionnel quotidien et bien-être au travail 24h/24",
    cta: "Essayez-la gratuitement, sans carte",
    aiLabel: "NUXA AI",
    aiBadge: "NEURO-PSI",
    aiSubtitle: "IA avancée de psychologie : étudiants, psychologues, travaux et science",
    aiMeta: "Entrer · 20 €/mois (130 questions)",
    phoneLabel: "Assistant commercial IA",
    phoneDescription: "Informations sur NUXA",
  },
  {
    lang: "DE",
    title: "NUXA",
    tagline: "Ein Psychologe in deiner Tasche",
    priceHint: "Ab 2,99 €/Monat",
    subtitle: "Tägliche emotionale Unterstützung & Wohlbefinden am Arbeitsplatz 24/7",
    cta: "Kostenlos testen, ohne Karte",
    aiLabel: "NUXA AI",
    aiBadge: "NEURO-PSI",
    aiSubtitle: "Fortschrittliche Psychologie-KI: Studierende, Psychologen, Arbeiten & Wissenschaft",
    aiMeta: "Starten · 20 €/Monat (130 Fragen)",
    phoneLabel: "KI-Vertriebsassistent",
    phoneDescription: "Informationen über NUXA",
  },
  {
    lang: "中文",
    title: "NUXA",
    tagline: "口袋里的心理咨询师",
    priceHint: "低至 2.99 €/月",
    subtitle: "全天候日常情绪支持与职场心理健康 24/7",
    cta: "免费试用，无需银行卡",
    aiLabel: "NUXA AI",
    aiBadge: "NEURO-PSI",
    aiSubtitle: "前沿心理学 AI：面向学生、心理学者、学术论文与科研期刊",
    aiMeta: "进入 · 20 €/月（130 个问题）",
    phoneLabel: "AI 商务助理",
    phoneDescription: "了解 NUXA 服务",
  },
  {
    lang: "日本語",
    title: "NUXA",
    tagline: "ポケットの中の心理カウンセラー",
    priceHint: "月額 2.99 €〜",
    subtitle: "毎日の心のケアと職場のメンタルヘルスを24時間サポート",
    cta: "カード不要で無料体験",
    aiLabel: "NUXA AI",
    aiBadge: "NEURO-PSI",
    aiSubtitle: "高度な心理学AI：学生・心理職・論文・科学誌向けに",
    aiMeta: "始める · 月額20 €（130質問）",
    phoneLabel: "AI営業アシスタント",
    phoneDescription: "NUXAのご案内",
  },
  {
    lang: "العربية",
    rtl: true,
    title: "NUXA",
    tagline: "أخصائي نفسي في جيبك",
    priceHint: "ابتداءً من 2.99 €/شهرياً",
    subtitle: "دعم عاطفي يومي وصحة نفسية في العمل على مدار الساعة 24/7",
    cta: "جرّبها مجاناً بدون بطاقة",
    aiLabel: "NUXA AI",
    aiBadge: "NEURO-PSI",
    aiSubtitle: "ذكاء اصطناعي متقدم في علم النفس: للطلاب، الأخصائيين، الأبحاث والمجلات العلمية",
    aiMeta: "دخول · 20 €/شهرياً (130 سؤالاً)",
    phoneLabel: "المساعد التجاري بالذكاء الاصطناعي",
    phoneDescription: "معلومات عن NUXA",
  },
  {
    lang: "हिन्दी",
    title: "NUXA",
    tagline: "आपकी जेब में एक मनोवैज्ञानिक",
    priceHint: "€2.99/माह से शुरू",
    subtitle: "दैनिक भावनात्मक सहयोग और कार्यस्थल कल्याण 24/7",
    cta: "बिना कार्ड के मुफ़्त आज़माएँ",
    aiLabel: "NUXA AI",
    aiBadge: "NEURO-PSI",
    aiSubtitle: "उन्नत मनोविज्ञान AI: छात्रों, मनोवैज्ञानिकों, शोध पत्रों और विज्ञान के लिए",
    aiMeta: "शुरू करें · €20/माह (130 प्रश्न)",
    phoneLabel: "AI वाणिज्यिक सहायक",
    phoneDescription: "NUXA के बारे में जानकारी",
  },
];

const SLIDE_DURATION_MS = 1500;
const TOTAL_DURATION_MS = SLIDES.length * SLIDE_DURATION_MS;
const RING_RADIUS = 19;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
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
  const [ringStarted, setRingStarted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(Math.ceil(TOTAL_DURATION_MS / 1000));
  const onFinishRef = useRef(onFinish);
  useEffect(() => { onFinishRef.current = onFinish; });

  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      setRingStarted(true);
    });

    const slideInterval = setInterval(() => {
      setActiveSlide((prev) => Math.min(prev + 1, SLIDES.length - 1));
    }, SLIDE_DURATION_MS);

    const countdownInterval = setInterval(() => {
      setSecondsLeft((prev) => Math.max(prev - 1, 1));
    }, 1000);

    const fadeTimeout = setTimeout(() => {
      setFadingOut(true);
    }, TOTAL_DURATION_MS - 400);

    const finishTimeout = setTimeout(() => {
      onFinishRef.current();
    }, TOTAL_DURATION_MS);

    return () => {
      cancelAnimationFrame(rafId);
      clearInterval(slideInterval);
      clearInterval(countdownInterval);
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
      {/* Top-right closing countdown ring + Skip intro button */}
      <div className="fixed top-4 right-4 sm:top-6 sm:right-6 z-10 flex flex-col items-center gap-1.5">
        <button
          type="button"
          onClick={() => onFinishRef.current()}
          title="Skip intro"
          aria-label={`Skip intro (${secondsLeft}s)`}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-950/60 backdrop-blur-xs transition-transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-[#d6e69a] cursor-pointer"
          data-testid="button-splash-countdown"
        >
          <svg className="h-12 w-12 -rotate-90" viewBox="0 0 44 44" aria-hidden="true">
            <circle
              cx="22"
              cy="22"
              r={RING_RADIUS}
              fill="none"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="2.5"
            />
            <circle
              cx="22"
              cy="22"
              r={RING_RADIUS}
              fill="none"
              stroke="#d6e69a"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={ringStarted ? RING_CIRCUMFERENCE : 0}
              style={{
                transition: `stroke-dashoffset ${TOTAL_DURATION_MS}ms linear`,
              }}
            />
          </svg>
          <span className="absolute text-xs font-semibold tabular-nums text-white/90">
            {secondsLeft}
          </span>
        </button>
        <button
          type="button"
          onClick={() => onFinishRef.current()}
          className="rounded-full border border-white/20 bg-slate-950/65 px-2.5 py-0.5 text-[11px] font-medium tracking-wide text-slate-200 backdrop-blur-xs transition-colors hover:border-[#d6e69a]/70 hover:text-white focus:outline-none focus:ring-2 focus:ring-[#d6e69a] cursor-pointer"
          data-testid="button-splash-skip-intro"
        >
          Skip intro
        </button>
      </div>

      <div className="my-auto flex w-full max-w-2xl shrink-0 flex-col items-center">
      <div className="mb-3 flex flex-wrap items-center justify-center gap-2 sm:mb-4 sm:gap-2.5">
        {[
          { code: "eu", label: "Unión Europea" },
          { code: "gb", label: "Reino Unido" },
          { code: "us", label: "Estados Unidos" },
          { code: "ca", label: "Canadá" },
          { code: "cn", label: "China" },
          { code: "jp", label: "Japón" },
          { code: "ae", label: "Emiratos Árabes Unidos" },
          { code: "in", label: "India" },
        ].map((flag) => (
          <img
            key={flag.code}
            src={`https://flagcdn.com/w40/${flag.code}.png`}
            srcSet={`https://flagcdn.com/w80/${flag.code}.png 2x`}
            alt={flag.label}
            title={flag.label}
            className="w-7 h-5 object-cover rounded-sm shadow-md ring-1 ring-white/20"
          />
        ))}
      </div>

      <div className="mb-3 flex items-center gap-5 sm:mb-4">
        <div className="flex items-center gap-2.5">
          <img src="/favicon.png" alt="NUXA" className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl shadow-lg shadow-indigo-500/30" />
          <img src="/icon-boy.png" alt="NUXA" className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl shadow-lg shadow-indigo-500/30" />
        </div>
        {/* Official credential seal */}
        <div translate="no" lang="en" className="opacity-90">
          <PsychologySeal size={82} />
        </div>
      </div>

      <div key={activeSlide} className="w-full px-1 text-center animate-in fade-in duration-300">
        <div className="mb-3 flex items-center justify-center gap-2.5">
          <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">{slide.title}</h1>
          <span className="inline-block text-[11px] font-semibold tracking-widest text-indigo-300 bg-indigo-500/10 border border-indigo-400/20 rounded-full px-2.5 py-0.5">
            {slide.lang}
          </span>
        </div>

        {/* Two clearly separated product cards */}
        <div
          dir={"rtl" in slide && slide.rtl ? "rtl" : "ltr"}
          className="mx-auto grid w-full max-w-xl grid-cols-1 gap-3 sm:grid-cols-2"
        >
          {/* Card 1: Un psicólogo en tu bolsillo */}
          <div className={`flex flex-col justify-between rounded-2xl border border-indigo-400/35 bg-indigo-950/55 p-4 backdrop-blur-xs ${"rtl" in slide && slide.rtl ? "text-right" : "text-left"}`}>
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-serif text-base sm:text-lg italic text-indigo-100">
                  {slide.tagline}
                </p>
                <span className="rounded-full border border-indigo-300/35 bg-indigo-400/15 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-100">
                  {slide.priceHint}
                </span>
              </div>
              <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-300">
                {slide.subtitle}
              </p>
            </div>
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
              className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-indigo-300"
            >
              {slide.cta}
            </Link>
          </div>

          {/* Card 2: NUXA AI */}
          <div className={`flex flex-col justify-between rounded-2xl border border-[#9ec8b2]/55 bg-[#123333]/85 p-4 shadow-[0_0_20px_rgba(158,200,178,0.14)] backdrop-blur-xs ${"rtl" in slide && slide.rtl ? "text-right" : "text-left"}`}>
            <div>
              <span className="inline-flex items-center gap-1.5 text-base sm:text-lg font-bold tracking-tight text-white">
                <span className="h-2 w-2 rounded-full bg-[#d6e69a]" aria-hidden="true" />
                {slide.aiLabel}
              </span>
              <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#cfe2d8]">
                {slide.aiSubtitle}
              </p>
            </div>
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
              className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-[#d6e69a] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#133636] transition-transform hover:-translate-y-0.5 hover:bg-[#e3f0b0] focus:outline-none focus:ring-2 focus:ring-[#d6e69a]"
              data-testid="button-splash-nuxa-ai"
            >
              {slide.aiMeta}
            </Link>
          </div>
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
          className="mt-4 inline-flex items-center gap-2 rounded-xl border border-cyan-400/60 bg-slate-950/70 px-4 py-2 text-sm font-semibold text-cyan-100 shadow-[0_0_14px_rgba(34,211,238,0.18)] transition-colors hover:border-cyan-300 hover:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-300"
        >
          <span aria-hidden="true">☎</span>
          <span>
            <span className="block text-[10px] font-medium uppercase tracking-wide text-cyan-300/80">
              {slide.phoneLabel}
            </span>
            <span className="block text-xs font-normal text-cyan-100">
              {slide.phoneDescription} · <span dir="ltr" className="font-semibold">{NUXA_VOICE_PHONE_DISPLAY}</span>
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
