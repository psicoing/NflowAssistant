import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import {
  ArrowRight,
  Brain,
  CheckCircle2,
  Compass,
  CreditCard,
  Globe2,
  HeartHandshake,
  Layers,
  Loader2,
  Moon,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
  Briefcase,
  MessageSquareHeart,
  Activity,
} from "lucide-react";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { SEOHead } from "@/components/SEOHead";
import { useLanguageContext } from "@/components/LanguageProvider";
import { useAuth } from "@/hooks/useAuth";
import { trackEvent } from "@/lib/analytics";
import { saveCheckoutReturn } from "@/lib/checkout-navigation";

type Lang = "es" | "en" | "fr";

const copy: Record<
  Lang,
  {
    seoTitle: string;
    seoDesc: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    lead: string;
    promptPlaceholder: string;
    promptFooter: string;
    promptSendLabel: string;
    promptExamples: { label: string; prompt: string }[];
    ctaRegister: string;
    ctaTrial: string;
    pillarsTitle: string;
    pillarsLead: string;
    pillars: { title: string; text: string }[];
    linesTitle: string;
    linesLead: string;
    lineCta: string;
    lines: { id: string; tag: string; title: string; text: string }[];
    boundaryTitle: string;
    boundaryCards: { title: string; text: string; linkLabel: string; href: string; external?: boolean }[];
    bottomTitle: string;
    bottomLead: string;
    bottomNote: string;
  }
> = {
  es: {
    seoTitle: "NUXA AI | Psicología aplicada con motor propio NEURO-PSI — 20 €/mes",
    seoDesc:
      "Accede a NUXA AI y su motor conversacional propio NEURO-PSI por 20 €/mes con un tope de 130 preguntas mensuales en más de 150 idiomas.",
    eyebrow: "NUXA AI · MOTOR PROPIO NEURO-PSI",
    title: "NUXA AI",
    subtitle: "IA avanzada de psicología y neurociencia para estudiantes, psicólogos, trabajos y revistas científicas",
    lead: "NUXA AI no es un chat genérico: combina modelos de lenguaje con NEURO-PSI, nuestro motor propio que orienta cada conversación según lo que necesitas en ese momento —escucha, comprensión o pasos prácticos— sin repetir propuestas que no te ayudan.",
    promptPlaceholder: "Pregunta a NUXA AI sobre psicología, estudios, trabajos o revistas científicas…",
    promptFooter: "Suscripción NUXA AI: 20 €/mes · hasta 130 preguntas al mes (sin prueba gratuita)",
    promptSendLabel: "Continuar al acceso de pago NUXA AI",
    promptExamples: [
      {
        label: "Habilidades de NUXA AI",
        prompt: "Explícame las habilidades de NUXA AI y su motor NEURO-PSI en psicología aplicada.",
      },
      {
        label: "Información avanzada",
        prompt: "Dame información avanzada y actualizada en psicología y neurociencia aplicada.",
      },
      {
        label: "Para estudiantes",
        prompt: "Ayúdame a estudiar y estructurar un tema universitario de psicología con conceptos clave.",
      },
      {
        label: "Para psicólogos",
        prompt: "Consulta de apoyo para psicólogos: síntesis de enfoques y evidencia actual sobre un tema.",
      },
      {
        label: "Trabajos",
        prompt: "Ayúdame a estructurar un trabajo académico (TFG/TFM o ensayo) de psicología con marco teórico.",
      },
      {
        label: "Revistas científicas",
        prompt: "Oriéntame sobre literatura y hallazgos recientes en revistas científicas de psicología y neurociencia.",
      },
    ],
    ctaRegister: "Suscribirme a NUXA AI — 20 €/mes",
    ctaTrial: "130 preguntas / mes · Cancela cuando quieras",
    pillarsTitle: "Por qué NUXA AI es distinta a un chat genérico",
    pillarsLead: "Cada turno pasa por la política conversacional propia de NEURO-PSI antes de responderte.",
    pillars: [
      {
        title: "Escucha, comprensión o acción práctica",
        text: "Distingue si hoy solo necesitas desahogarte sin ejercicios, entender qué está pasando o probar una herramienta concreta paso a paso.",
      },
      {
        title: "Seguimiento real sin repetir errores",
        text: "Registra qué propuso, qué probaste y cómo te fue. Si algo no te sirvió o lo rechazaste, no vuelve a insistir con lo mismo.",
      },
      {
        title: "Corrección inmediata sin excusas",
        text: "Si corriges una interpretación o cambias de prioridad, el motor ajusta el rumbo en el acto en lugar de defender la respuesta anterior.",
      },
      {
        title: "Seguridad y límites claros",
        text: "No diagnostica ni sustituye terapia clínica. Si algo te hace sentir peor, detiene la actividad y orienta hacia apoyo profesional humano.",
      },
    ],
    linesTitle: "Todas las líneas de NEURO-PSI en un solo lugar",
    linesLead: "Elige la línea que más encaja contigo ahora y da el paso al registro para empezar a trabajarla con NUXA AI.",
    lineCta: "Empezar con esta línea",
    lines: [
      {
        id: "ansiedad",
        tag: "Regulación emocional",
        title: "Ansiedad y sobrecarga diaria",
        text: "Comprensión de los disparadores, técnicas de regulación somática y pautas claras para recuperar calma sin exigencias irreales.",
      },
      {
        id: "estres-laboral",
        tag: "Entorno laboral · ISO 45003",
        title: "Estrés laboral y burnout",
        text: "Gestión de carga mental, desconexión, prevención del desgaste profesional y bienestar psicosocial para personas y equipos.",
      },
      {
        id: "sueno",
        tag: "Descanso y mente",
        title: "Sueño y ansiedad nocturna",
        text: "Rutinas de desaceleración, manejo de pensamientos en bucle antes de dormir y hábitos de descanso sostenibles.",
      },
      {
        id: "relaciones",
        tag: "Vínculos y comunicación",
        title: "Relaciones, pareja y límites sin culpa",
        text: "Preparación de conversaciones difíciles, comunicación asertiva y cuidado de los límites personales en pareja, familia o trabajo.",
      },
      {
        id: "autoestima",
        tag: "Crecimiento personal",
        title: "Autoestima, bloqueo y hábitos",
        text: "Trabajo con la autocrítica, toma de decisiones en momentos de duda y pequeños cambios sostenibles en tu rutina.",
      },
      {
        id: "duelo",
        tag: "Transiciones vitales",
        title: "Duelo, rupturas y cambios difíciles",
        text: "Acompañamiento respetuoso en pérdidas, separaciones o etapas de incertidumbre, sin apresurar tus tiempos.",
      },
      {
        id: "familia",
        tag: "Familias y jóvenes",
        title: "Familia, crianza y adolescencia",
        text: "Orientación psicoeducativa para madres, padres y entorno familiar, con apoyo adaptado y entorno con control parental.",
      },
      {
        id: "neuropsicologia",
        tag: "Neurociencia aplicada",
        title: "Neuropsicología, atención y memoria",
        text: "Comprensión práctica de cómo responde tu cerebro al estrés, la fatiga cognitiva, la atención y la regulación del sistema nervioso.",
      },
    ],
    boundaryTitle: "Un ecosistema claro: IA, recursos abiertos y atención humana",
    boundaryCards: [
      {
        title: "NUXA AI (Motor NEURO-PSI)",
        text: "Suscripción mensual de 20 €/mes con un tope de 130 preguntas al mes en más de 150 idiomas.",
        linkLabel: "Suscribirme — 20 €/mes",
        href: "#checkout",
      },
      {
        title: "Recursos gratuitos sin registro",
        text: "Herramientas inmediatas en tu dispositivo: desahogo efímero, borrador de conversaciones difíciles, tarjetas de estado y respiración.",
        linkLabel: "Abrir recursos",
        href: "/recursos",
      },
      {
        title: "Atención profesional humana",
        text: "NUXA AI no sustituye a un psicólogo colegiado ni a servicios de urgencia. Cuando necesitas atención clínica humana, tienes acceso directo.",
        linkLabel: "Ver INS NEURONMEG",
        href: "https://www.neuronmeg.com",
        external: true,
      },
    ],
    bottomTitle: "Activa NUXA AI — 20 €/mes",
    bottomLead: "Acceso completo al motor NEURO-PSI con un tope de 130 preguntas al mes, sin permanencia.",
    bottomNote: "20 €/mes · Hasta 130 preguntas/mes · Más de 150 idiomas · Cancela cuando quieras",
  },
  en: {
    seoTitle: "NUXA AI | Pioneer Applied Psychology Platform with Proprietary NEURO-PSI Engine",
    seoDesc:
      "Discover NUXA AI and its proprietary NEURO-PSI conversational engine: applied psychology and neuroscience lines available 24/7 in over 150 languages.",
    eyebrow: "NUXA AI · PROPRIETARY NEURO-PSI ENGINE",
    title: "NUXA AI",
    subtitle: "Advanced psychology & neuroscience AI for students, psychologists, academic work, and scientific journals",
    lead: "NUXA AI is not a generic chatbot: it combines language models with NEURO-PSI, our proprietary engine that adapts each reply to what you need right now — listening, clarity, or practical steps — without repeating unhelpful advice.",
    promptPlaceholder: "Ask NUXA AI about psychology, academic papers, clinical frameworks, or scientific journals…",
    promptFooter: "NUXA AI subscription: €20/month · up to 130 questions per month (no free trial)",
    promptSendLabel: "Continue to NUXA AI subscription",
    promptExamples: [
      {
        label: "NUXA AI capabilities",
        prompt: "Explain NUXA AI's capabilities and how the NEURO-PSI engine works in applied psychology.",
      },
      {
        label: "Advanced information",
        prompt: "Provide advanced, evidence-based information in applied psychology and neuroscience.",
      },
      {
        label: "For students",
        prompt: "Help me study and structure a university psychology topic with key frameworks.",
      },
      {
        label: "For psychologists",
        prompt: "Professional reference for psychologists: synthesize current approaches and evidence on a topic.",
      },
      {
        label: "Academic papers",
        prompt: "Help me outline a psychology academic paper or thesis with theoretical framework.",
      },
      {
        label: "Scientific journals",
        prompt: "Guide me through recent findings and literature in psychology and neuroscience journals.",
      },
    ],
    ctaRegister: "Subscribe to NUXA AI — €20/month",
    ctaTrial: "130 questions / month · Cancel anytime",
    pillarsTitle: "Why NUXA AI is different from a generic chat",
    pillarsLead: "Every turn runs through NEURO-PSI's proprietary conversational policy before replying.",
    pillars: [
      {
        title: "Listening, understanding, or practical action",
        text: "Distinguishes whether you simply need to be heard today, want to understand what is happening, or prefer a concrete exercise.",
      },
      {
        title: "Real follow-through without repeating dead ends",
        text: "Tracks what was suggested, what you tried, and how it went — never repeating rejected or unhelpful proposals.",
      },
      {
        title: "Immediate course correction",
        text: "If you correct an interpretation or shift priorities, the engine adapts immediately instead of defending a previous reply.",
      },
      {
        title: "Clear boundaries and safety",
        text: "Never diagnoses or replaces clinical therapy. If anything makes you feel worse, it pauses and points toward human professional support.",
      },
    ],
    linesTitle: "All NEURO-PSI lines in one place",
    linesLead: "Pick the area that fits you right now and move straight into registration to explore it with NUXA AI.",
    lineCta: "Start with this line",
    lines: [
      {
        id: "ansiedad",
        tag: "Emotional regulation",
        title: "Anxiety & daily overwhelm",
        text: "Understand triggers, somatic grounding techniques, and realistic steps to regain calm.",
      },
      {
        id: "estres-laboral",
        tag: "Workplace · ISO 45003",
        title: "Work stress & burnout",
        text: "Mental load management, unplugging, burnout prevention, and psychosocial wellbeing for individuals and teams.",
      },
      {
        id: "sueno",
        tag: "Rest & recovery",
        title: "Sleep & nighttime anxiety",
        text: "Wind-down routines, calming racing thoughts at night, and sustainable rest habits.",
      },
      {
        id: "relaciones",
        tag: "Relationships & communication",
        title: "Relationships & healthy boundaries",
        text: "Prepare difficult conversations, assertive communication, and guilt-free personal boundaries.",
      },
      {
        id: "autoestima",
        tag: "Personal growth",
        title: "Self-esteem, blocks & habits",
        text: "Work through self-criticism, decision fatigue, and small sustainable changes in daily life.",
      },
      {
        id: "duelo",
        tag: "Life transitions",
        title: "Grief, breakups & major changes",
        text: "Respectful guidance through loss, separation, or uncertain chapters at your own pace.",
      },
      {
        id: "familia",
        tag: "Families & youth",
        title: "Family, parenting & adolescence",
        text: "Psychoeducational guidance for parents and families, supported by dedicated parental controls.",
      },
      {
        id: "neuropsicologia",
        tag: "Applied neuroscience",
        title: "Neuropsychology, focus & memory",
        text: "Practical understanding of how your brain responds to stress, cognitive fatigue, focus, and nervous system regulation.",
      },
    ],
    boundaryTitle: "A clear ecosystem: AI, free tools, and human care",
    boundaryCards: [
      {
        title: "NUXA AI (NEURO-PSI Engine)",
        text: "Monthly subscription at €20/month with up to 130 questions per month in over 150 languages.",
        linkLabel: "Subscribe — €20/month",
        href: "#checkout",
      },
      {
        title: "Free tools without sign-up",
        text: "Instant private tools on your device: ephemeral vent, difficult conversation builder, mood cards, and guided breathing.",
        linkLabel: "Open resources",
        href: "/recursos",
      },
      {
        title: "Human professional care",
        text: "NUXA AI does not replace a licensed psychologist or emergency services. When human clinical care is needed, access is clear.",
        linkLabel: "Visit INS NEURONMEG",
        href: "https://www.neuronmeg.com",
        external: true,
      },
    ],
    bottomTitle: "Activate NUXA AI — €20/month",
    bottomLead: "Full access to the NEURO-PSI engine with up to 130 questions per month, cancel anytime.",
    bottomNote: "€20/month · Up to 130 questions/month · 150+ languages · Cancel anytime",
  },
  fr: {
    seoTitle: "NUXA AI | Plateforme pionnière de psychologie appliquée avec moteur propre NEURO-PSI",
    seoDesc:
      "Découvrez NUXA AI et son moteur conversationnel propre NEURO-PSI : toutes les lignes de psychologie appliquée et neurosciences 24h/24 en plus de 150 langues.",
    eyebrow: "NUXA AI · MOTEUR PROPRE NEURO-PSI",
    title: "NUXA AI",
    subtitle: "IA avancée en psychologie et neurosciences pour étudiants, psychologues, travaux et revues scientifiques",
    lead: "NUXA AI n'est pas un chat générique : il associe des modèles de langage à NEURO-PSI, notre moteur propre qui adapte chaque réponse à votre besoin du moment — écoute, compréhension ou étapes concrètes — sans répéter ce qui ne vous aide pas.",
    promptPlaceholder: "Interrogez NUXA AI sur la psychologie, des travaux académiques ou des revues scientifiques…",
    promptFooter: "Abonnement NUXA AI : 20 €/mois · jusqu'à 130 questions par mois (sans essai gratuit)",
    promptSendLabel: "Continuer vers l'abonnement NUXA AI",
    promptExamples: [
      {
        label: "Capacités de NUXA AI",
        prompt: "Expliquez les capacités de NUXA AI et le fonctionnement du moteur NEURO-PSI.",
      },
      {
        label: "Information avancée",
        prompt: "Fournissez une synthèse avancée fondée sur les preuves en psychologie et neurosciences.",
      },
      {
        label: "Pour étudiants",
        prompt: "Aidez-moi à structurer et réviser un sujet universitaire de psychologie.",
      },
      {
        label: "Pour psychologues",
        prompt: "Synthèse professionnelle pour psychologues : approches et données actuelles sur un thème.",
      },
      {
        label: "Travaux académiques",
        prompt: "Aidez-moi à structurer un mémoire ou travail universitaire en psychologie.",
      },
      {
        label: "Revues scientifiques",
        prompt: "Présentez les avancées récentes issues de revues scientifiques en psychologie et neurosciences.",
      },
    ],
    ctaRegister: "S'abonner à NUXA AI — 20 €/mois",
    ctaTrial: "130 questions / mois · Sans engagement",
    pillarsTitle: "Pourquoi NUXA AI se distingue d'un chat générique",
    pillarsLead: "Chaque échange passe par la politique conversationnelle propre de NEURO-PSI.",
    pillars: [
      {
        title: "Écoute, compréhension ou action pratique",
        text: "Distingue si vous avez besoin d'être écouté, de comprendre ce que vous traversez ou de tester un exercice concret.",
      },
      {
        title: "Suivi réel sans répétition inutile",
        text: "Prend en compte ce qui a été essayé et ce qui vous a aidé, sans insister sur une piste refusée ou inefficace.",
      },
      {
        title: "Ajustement immédiat",
        text: "Si vous corrigez une interprétation, le moteur ajuste aussitôt le cap au lieu de défendre sa réponse précédente.",
      },
      {
        title: "Cadre clair et sécurité",
        text: "Ne pose aucun diagnostic et ne remplace pas un suivi clinique. En cas de malaise accru, il s'arrête et oriente vers un soutien humain.",
      },
    ],
    linesTitle: "Toutes les lignes de NEURO-PSI au même endroit",
    linesLead: "Choisissez le thème qui vous correspond aujourd'hui et passez directement à l'inscription pour l'explorer avec NUXA AI.",
    lineCta: "Commencer avec cette ligne",
    lines: [
      {
        id: "ansiedad",
        tag: "Régulation émotionnelle",
        title: "Anxiété et surcharge quotidienne",
        text: "Comprendre les déclencheurs, techniques d'apaisement et repères concrets pour retrouver du calme.",
      },
      {
        id: "estres-laboral",
        tag: "Travail · ISO 45003",
        title: "Stress professionnel et burnout",
        text: "Gestion de la charge mentale, déconnexion et prévention de l'épuisement pour particuliers et équipes.",
      },
      {
        id: "sueno",
        tag: "Sommeil et récupération",
        title: "Sommeil et anxiété nocturne",
        text: "Routines d'apaisement, gestion des ruminations le soir et habitudes de repos durables.",
      },
      {
        id: "relaciones",
        tag: "Relations et communication",
        title: "Relations, couple et limites saines",
        text: "Préparer les conversations difficiles, communication assertive et respect de vos limites.",
      },
      {
        id: "autoestima",
        tag: "Développement personnel",
        title: "Estime de soi, blocages et habitudes",
        text: "Apaiser l'autocritique, clarifier vos choix et avancer par petits pas durables.",
      },
      {
        id: "duelo",
        tag: "Transitions de vie",
        title: "Deuil, ruptures et changements",
        text: "Un accompagnement respectueux dans les pertes, séparations ou périodes d'incertitude.",
      },
      {
        id: "familia",
        tag: "Familles et jeunes",
        title: "Famille, parentalité et adolescence",
        text: "Repères psychoéducatifs pour les parents et les familles, avec contrôle parental dédié.",
      },
      {
        id: "neuropsicologia",
        tag: "Neurosciences appliquées",
        title: "Neuropsychologie, attention et mémoire",
        text: "Comprendre concrètement l'effet du stress, de la fatigue cognitive et la régulation du système nerveux.",
      },
    ],
    boundaryTitle: "Un écosystème clair : IA, ressources libres et suivi humain",
    boundaryCards: [
      {
        title: "NUXA AI (Moteur NEURO-PSI)",
        text: "Abonnement mensuel de 20 €/mois avec jusqu'à 130 questions par mois dans plus de 150 langues.",
        linkLabel: "S'abonner — 20 €/mois",
        href: "#checkout",
      },
      {
        title: "Ressources gratuites sans inscription",
        text: "Outils immédiats sur votre appareil : défouloir éphémère, brouillon de conversations difficiles, cartes d'humeur et respiration.",
        linkLabel: "Ouvrir les ressources",
        href: "/recursos",
      },
      {
        title: "Accompagnement humain professionnel",
        text: "NUXA AI ne remplace pas un psychologue diplômé ni les urgences. L'accès vers un professionnel reste toujours clair.",
        linkLabel: "Voir INS NEURONMEG",
        href: "https://www.neuronmeg.com",
        external: true,
      },
    ],
    bottomTitle: "Activez NUXA AI — 20 €/mois",
    bottomLead: "Accès complet au moteur NEURO-PSI jusqu'à 130 questions par mois, sans engagement.",
    bottomNote: "20 €/mois · Jusqu'à 130 questions/mois · 150+ langues · Sans engagement",
  },
};

const lineIcons = [
  Activity,
  Briefcase,
  Moon,
  MessageSquareHeart,
  Sparkles,
  Compass,
  Users,
  Brain,
];

export default function NuxaAiPage() {
  const { currentLanguage } = useLanguageContext();
  const { isAuthenticated, needsPayment, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [promptText, setPromptText] = useState("");
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const autoTriggeredRef = useRef(false);
  const lang: Lang =
    currentLanguage === "en" || currentLanguage === "fr" ? currentLanguage : "es";
  const t = copy[lang];

  const startNuxaAiCheckout = async (source: string, messageOverride?: string) => {
    setCheckoutError("");
    const trimmed = (messageOverride ?? promptText).trim();
    try {
      if (trimmed) {
        sessionStorage.setItem("nuxa_ai_pending_prompt", trimmed);
      }
    } catch {
      // ignore storage restrictions
    }

    trackEvent("nuxa_ai_checkout_initiated", {
      source,
      has_text: Boolean(trimmed),
      authenticated: isAuthenticated,
      language: lang,
    });

    if (isAuthenticated && !needsPayment) {
      setLocation("/chat");
      return;
    }

    if (!isAuthenticated) {
      saveCheckoutReturn("/nuxa-ai?checkout=1");
      setLocation("/login");
      return;
    }

    setCheckoutLoading(true);
    try {
      const res = await fetch("/api/stripe/create-checkout-session", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: "nuxa_ai" }),
      });
      if (res.status === 401) {
        saveCheckoutReturn("/nuxa-ai?checkout=1");
        setLocation("/login");
        return;
      }
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
        return;
      }
      setCheckoutError(data.message || data.error || "No se pudo iniciar el pago con Stripe.");
    } catch {
      setCheckoutError("Error de conexión al iniciar el pago. Inténtalo de nuevo.");
    } finally {
      setCheckoutLoading(false);
    }
  };

  useEffect(() => {
    if (isLoading || autoTriggeredRef.current) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("checkout") === "1" && isAuthenticated) {
      autoTriggeredRef.current = true;
      startNuxaAiCheckout("return_from_login");
    }
  }, [isLoading, isAuthenticated, needsPayment]);

  const handlePromptSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    startNuxaAiCheckout("prompt_box");
  };

  const handleExampleClick = (example: string) => {
    setPromptText(example);
    textareaRef.current?.focus();
  };

  return (
    <div className="min-h-screen bg-[#f6f8f4] text-[#173e3d] flex flex-col">
      <SEOHead
        title={t.seoTitle}
        description={t.seoDesc}
        canonicalUrl="https://nuxa.life/nuxa-ai"
        language={lang === "en" ? "en-US" : lang === "fr" ? "fr-FR" : "es-ES"}
      />
      <Header />

      <main className="flex-1 pt-16">
        {/* Clean Claude-style centered NUXA AI prompt hero */}
        <section className="border-b border-[#d6e3dc] bg-gradient-to-b from-white via-[#f8faf7] to-[#f3f6ef] px-4 py-10 sm:py-16">
          <div className="mx-auto max-w-4xl">
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-2 rounded-xl border border-[#d6e3dc] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#173e3d] shadow-xs">
                <Brain className="h-4 w-4 text-[#174f50]" aria-hidden="true" />
                <span>NUXA AI</span>
                <span className="rounded-md bg-[#e9efe8] px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-[#356358]">
                  NEURO-PSI
                </span>
              </div>
            </div>

            <div className="mt-8 flex flex-col items-center text-center sm:mt-10">
              <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#cbded6] bg-white shadow-sm">
                <Sparkles className="h-7 w-7 text-[#174f50]" aria-hidden="true" />
              </div>

              <h1 className="mt-4 text-3xl font-bold tracking-[-0.03em] text-[#133636] sm:text-5xl">
                {t.title}
              </h1>
              <p className="mt-2 max-w-xl text-base text-[#49635f] sm:text-lg">
                {t.subtitle}
              </p>

              {/* Prompt input card */}
              <form
                onSubmit={handlePromptSubmit}
                className="mt-7 w-full max-w-2xl rounded-2xl border border-[#c3d8ce] bg-white p-3 text-left shadow-sm transition-shadow focus-within:border-[#174f50] focus-within:shadow-md sm:p-4"
                data-testid="form-nuxa-ai-prompt"
              >
                <textarea
                  ref={textareaRef}
                  rows={2}
                  value={promptText}
                  onChange={(e) => setPromptText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handlePromptSubmit();
                    }
                  }}
                  placeholder={t.promptPlaceholder}
                  aria-label={t.promptPlaceholder}
                  className="w-full resize-none border-0 bg-transparent px-2 py-1 text-base text-[#173e3d] placeholder:text-[#7c948e] focus:outline-none"
                  data-testid="input-nuxa-ai-prompt"
                />
                <div className="mt-2 flex items-center justify-between gap-3 border-t border-[#ebf1ec] pt-2.5">
                  <span className="text-[11px] text-[#5e7872] sm:text-xs">
                    {t.promptFooter}
                  </span>
                  <button
                    type="submit"
                    disabled={checkoutLoading}
                    aria-label={t.promptSendLabel}
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#174f50] text-white transition-colors hover:bg-[#103d3e] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4e8176] cursor-pointer"
                    data-testid="button-send-nuxa-ai-prompt"
                  >
                    {checkoutLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Send className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {checkoutError && (
                  <p className="mt-2 text-xs font-medium text-red-700" role="alert">
                    {checkoutError}
                  </p>
                )}
              </form>

              {/* Transparent subscription pill */}
              <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-[#cbded6] bg-[#eef4ee] px-3.5 py-1 text-xs font-semibold text-[#174f50]">
                <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                <span>20 €/mes · Hasta 130 preguntas/mes</span>
              </div>

              {/* Clickable NUXA AI capability buttons */}
              <div className="mt-4 flex max-w-2xl flex-wrap justify-center gap-2">
                {t.promptExamples.map((example) => (
                  <button
                    key={example.label}
                    type="button"
                    onClick={() => handleExampleClick(example.prompt)}
                    className="rounded-full border border-[#d6e3dc] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1d4542] transition-colors hover:border-[#174f50] hover:bg-[#e9f2ec] cursor-pointer"
                  >
                    {example.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Motor propio NEURO-PSI pillars */}
        <section className="px-4 py-12 sm:py-16">
          <div className="mx-auto max-w-6xl">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#55776a]">
                <Layers className="h-4 w-4" aria-hidden="true" />
                NEURO-PSI
              </div>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-[#173e3d] sm:text-3xl">
                {t.pillarsTitle}
              </h2>
              <p className="mt-2 text-base text-[#526b68]">{t.pillarsLead}</p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {t.pillars.map((pillar, idx) => (
                <div
                  key={pillar.title}
                  className="rounded-2xl border border-[#d6e3dc] bg-white p-5 shadow-xs"
                >
                  <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#e9efe8] text-xs font-bold text-[#174f50]">
                    0{idx + 1}
                  </div>
                  <h3 className="mt-3 text-base font-semibold text-[#173e3d]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#526b68]">
                    {pillar.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Todas las líneas de NEURO-PSI */}
        <section className="border-y border-[#cbded6] bg-[#eef3ec] px-4 py-12 sm:py-16">
          <div className="mx-auto max-w-6xl">
            <div className="max-w-3xl">
              <h2 className="text-2xl font-semibold tracking-[-0.03em] text-[#173e3d] sm:text-3xl">
                {t.linesTitle}
              </h2>
              <p className="mt-2 text-base text-[#526b68]">{t.linesLead}</p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {t.lines.map((line, idx) => {
                const Icon = lineIcons[idx % lineIcons.length];
                return (
                  <button
                    key={line.id}
                    type="button"
                    onClick={() => startNuxaAiCheckout(`line_${line.id}`, line.title)}
                    className="group flex flex-col justify-between rounded-2xl border border-[#d6e3dc] bg-[#f8faf7] p-5 text-left transition-all hover:-translate-y-0.5 hover:border-[#557d65] hover:bg-white hover:shadow-sm cursor-pointer"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#e4eee6] text-[#174f50]">
                          <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                        </span>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#557d65]">
                          {line.tag}
                        </span>
                      </div>
                      <h3 className="mt-4 text-base font-semibold text-[#173e3d]">
                        {line.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#526b68]">
                        {line.text}
                      </p>
                    </div>
                    <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#174f50] group-hover:text-[#0f3a3b]">
                      {t.lineCta}
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Clear Ecosystem Boundaries */}
        <section className="px-4 py-12 sm:py-16">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-2xl font-semibold tracking-[-0.03em] text-[#173e3d] sm:text-3xl">
              {t.boundaryTitle}
            </h2>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {t.boundaryCards.map((card, i) => (
                <div
                  key={card.title}
                  className="flex flex-col justify-between rounded-2xl border border-[#d6e3dc] bg-white p-5"
                >
                  <div>
                    <div className="mb-3 inline-flex items-center gap-2 text-xs font-semibold text-[#557d65]">
                      {i === 0 ? (
                        <Brain className="h-4 w-4" aria-hidden="true" />
                      ) : i === 1 ? (
                        <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <HeartHandshake className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>0{i + 1}</span>
                    </div>
                    <h3 className="text-base font-semibold text-[#173e3d]">{card.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#526b68]">{card.text}</p>
                  </div>
                  <div className="mt-4">
                    {card.href === "#checkout" ? (
                      <button
                        type="button"
                        onClick={() => startNuxaAiCheckout("ecosystem_card")}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#174f50] hover:underline cursor-pointer"
                      >
                        {card.linkLabel}
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    ) : card.external ? (
                      <a
                        href={card.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#174f50] hover:underline"
                      >
                        {card.linkLabel}
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                    ) : (
                      <Link
                        href={card.href}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#174f50] hover:underline"
                      >
                        {card.linkLabel}
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="px-4 pb-16">
          <div className="mx-auto max-w-6xl rounded-[1.75rem] bg-[#173e3d] px-6 py-10 text-center text-[#f3f6ef] sm:px-10 sm:py-12">
            <div className="mx-auto inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#d6e69a]">
              <Globe2 className="h-4 w-4" aria-hidden="true" />
              NUXA AI
            </div>
            <h2 className="mt-3 text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
              {t.bottomTitle}
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-[#d3e2da] sm:text-base">
              {t.bottomLead}
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                type="button"
                disabled={checkoutLoading}
                onClick={() => startNuxaAiCheckout("bottom_subscribe")}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#d6e69a] px-7 py-3 text-sm font-semibold text-[#133636] transition-colors hover:bg-[#e3f0b0] disabled:opacity-60 cursor-pointer"
                data-testid="button-subscribe-nuxa-ai-bottom"
              >
                {checkoutLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <CreditCard className="h-4 w-4" aria-hidden="true" />
                )}
                {t.ctaRegister}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-[#b9d4c7]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#d6e69a]" aria-hidden="true" />
              {t.bottomNote}
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
