import { useState } from "react";
import { Link } from "wouter";
import { Activity, ArrowRight, BookOpen, Briefcase, Calendar, Clock, Eye, Feather, Globe, GraduationCap, Heart, Leaf, MessageSquare, Moon, Share2, Shield, Sparkles, Target, Waves } from "lucide-react";
import { useLanguageContext } from "@/components/LanguageProvider";
import { kidsCopy, type KidsLang } from "./nuxa-kids/nuxa-kids-data";
import { ResourceOverview } from "./resource-overview";
import "./resources.css";

export type ResourceView = "main" | "nuxa-kids" | "emotional-log" | "affirmation" | "evaluation" | "emotion-history" | "breathing" | "gratitude" | "bad-day" | "grounding" | "bilateral" | "iso-check" | "emotion-wheel" | "body-stress" | "emotion-dashboard" | "bienestar-test" | "programa-7dias" | "meditacion" | "biblioteca" | "fichas-situacion" | "ephemeral-vent" | "difficult-conversations" | "whatsapp-cards";
export type ResourceAction = Exclude<ResourceView, "main" | "evaluation"> | "alerts" | "bibliography" | "evaluation-ansiedad" | "evaluation-depresion" | "evaluation-autoestima";
export type Need = "Calmarme" | "Entender emociones" | "Descansar" | "Bienestar laboral";
type ResourceEntry = { id: ResourceAction; title: string; description: string; categories: Need[]; time: string; icon: typeof Heart; tone: string };

export const resourceEntries: ResourceEntry[] = [
  { id: "ephemeral-vent", title: "Desahogo que desaparece", description: "Escribe sin filtro y suelta el texto: se borra al instante sin guardarse en ningún sitio.", categories: ["Calmarme", "Descansar"], time: "Efímero", icon: Feather, tone: "mint" },
  { id: "whatsapp-cards", title: "Tarjetas de cómo estoy hoy", description: "Crea una tarjeta amable para enviar por WhatsApp cuando no te salen las palabras.", categories: ["Calmarme", "Entender emociones", "Descansar"], time: "WhatsApp", icon: Share2, tone: "sand" },
  { id: "difficult-conversations", title: "Borrador de conversaciones difíciles", description: "Prepara qué decir en tres tonos (suave, equilibrado o firme) antes de hablar o escribir.", categories: ["Entender emociones", "Bienestar laboral"], time: "3 tonos", icon: MessageSquare, tone: "lilac" },
  { id: "breathing", title: "Respiración guiada", description: "Tres ritmos para acompañar tu respiración, a tu manera.", categories: ["Calmarme", "Descansar"], time: "A tu ritmo", icon: Activity, tone: "mint" },
  { id: "grounding", title: "Grounding 5-4-3-2-1", description: "Un recorrido sensorial para volver al momento presente.", categories: ["Calmarme"], time: "5 pasos", icon: Eye, tone: "sand" },
  { id: "bad-day", title: "Día Malo", description: "Primeros pasos sencillos para un día que se siente cuesta arriba.", categories: ["Calmarme"], time: "Guía breve", icon: Heart, tone: "rose" },
  { id: "bilateral", title: "Estimulación bilateral", description: "Un punto visual alterna de lado a lado. Puedes parar cuando quieras.", categories: ["Calmarme"], time: "A tu ritmo", icon: Waves, tone: "lilac" },
  { id: "emotional-log", title: "Registro emocional", description: "Haz una pausa y pon nombre a cómo te sientes hoy.", categories: ["Entender emociones"], time: "30 segundos", icon: Heart, tone: "rose" },
  { id: "emotion-history", title: "Historial emocional", description: "Consulta tus registros en un calendario mensual.", categories: ["Entender emociones"], time: "Calendario", icon: Calendar, tone: "mint" },
  { id: "emotion-wheel", title: "Rueda de emociones", description: "Explora matices y encuentra palabras para lo que sientes.", categories: ["Entender emociones"], time: "24 emociones", icon: Target, tone: "lilac" },
  { id: "affirmation", title: "Afirmación del día", description: "Una frase amable para empezar desde donde estás.", categories: ["Entender emociones"], time: "1 minuto", icon: Sparkles, tone: "sand" },
  { id: "emotion-dashboard", title: "Evolución emocional", description: "Revisa tus registros de las últimas dos semanas.", categories: ["Entender emociones"], time: "Tus tendencias", icon: Activity, tone: "mint" },
  { id: "bienestar-test", title: "Test de bienestar", description: "Cinco preguntas orientativas sobre cómo te encuentras esta semana.", categories: ["Entender emociones"], time: "5 preguntas", icon: Heart, tone: "rose" },
  { id: "meditacion", title: "Meditaciones guiadas", description: "Meditaciones narradas para una pausa de calma, sueño o autoestima.", categories: ["Descansar", "Calmarme"], time: "Audio guiado", icon: Moon, tone: "lilac" },
  { id: "programa-7dias", title: "Programas de 7 días", description: "Un ejercicio diario para sueño, ansiedad o autoestima.", categories: ["Descansar", "Entender emociones"], time: "3 programas", icon: Calendar, tone: "mint" },
  { id: "gratitude", title: "Diario de gratitud", description: "Una pausa para reconocer tres cosas positivas del día.", categories: ["Descansar", "Entender emociones"], time: "3 apuntes", icon: BookOpen, tone: "sand" },
  { id: "body-stress", title: "Mapa de estrés corporal", description: "Observa dónde notas tensión y explora los ejercicios disponibles.", categories: ["Bienestar laboral"], time: "10 zonas", icon: Activity, tone: "rose" },
  { id: "iso-check", title: "Autochequeo ISO 45003", description: "Una revisión orientativa del bienestar psicosocial en el trabajo.", categories: ["Bienestar laboral"], time: "6 preguntas", icon: Briefcase, tone: "mint" },
  { id: "biblioteca", title: "Biblioteca de autoayuda", description: "Explora las lecturas y sus fichas para encontrar un tema que te interese.", categories: ["Entender emociones", "Descansar", "Bienestar laboral"], time: "Biblioteca", icon: BookOpen, tone: "sand" },
  { id: "fichas-situacion", title: "Fichas de situación de vida", description: "Orientación según lo que estás viviendo, no según un diagnóstico.", categories: ["Entender emociones", "Bienestar laboral"], time: "Guías prácticas", icon: Leaf, tone: "mint" },
  { id: "bibliography", title: "Bibliografía recomendada", description: "Lecturas sobre ansiedad, depresión y estrés laboral.", categories: ["Entender emociones", "Bienestar laboral"], time: "Lecturas", icon: BookOpen, tone: "sand" },
  { id: "evaluation-ansiedad", title: "Evaluación de ansiedad", description: "Un cuestionario orientativo. No establece un diagnóstico.", categories: ["Entender emociones"], time: "5 min", icon: Target, tone: "lilac" },
  { id: "evaluation-depresion", title: "Evaluación de depresión", description: "Una orientación inicial que no sustituye una valoración profesional.", categories: ["Entender emociones"], time: "5 min", icon: Heart, tone: "rose" },
  { id: "evaluation-autoestima", title: "Evaluación de autoestima", description: "Reflexiona sobre cómo te valoras con un cuestionario orientativo.", categories: ["Entender emociones"], time: "5 min", icon: Sparkles, tone: "sand" },
  { id: "alerts", title: "Señales de alerta", description: "Cuándo conviene parar y buscar ayuda profesional.", categories: ["Calmarme", "Bienestar laboral"], time: "Seguridad", icon: Shield, tone: "rose" },
];

const needs: { label: Need; icon: typeof Heart; note: string }[] = [
  { label: "Calmarme", icon: Waves, note: "Un paso amable, ahora" },
  { label: "Entender emociones", icon: Heart, note: "Poner palabras a lo que pasa" },
  { label: "Descansar", icon: Moon, note: "Bajar el ritmo un momento" },
  { label: "Bienestar laboral", icon: Briefcase, note: "Cuidarte también en el trabajo" },
];

export function ResourceCatalogue({ onOpen, onAssistance, streak }: { onOpen: (action: ResourceAction) => void; onAssistance: () => void; streak: number }) {
  const { currentLanguage } = useLanguageContext();
  const kidsLang: KidsLang = currentLanguage === "en" || currentLanguage === "fr" ? currentLanguage : "es";
  const kt = kidsCopy[kidsLang];
  const [need, setNeed] = useState<Need>("Calmarme");
  const visible = resourceEntries.filter(entry => entry.categories.includes(need));
  const handleSelectNeed = (targetNeed: Need) => {
    setNeed(targetNeed);
    document.getElementById("nr-category")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  return (
    <section aria-labelledby="nr-heading">
      <div className="nr-tools-bar">
        <span><Leaf size={16} /> Gratuitos y sin registro</span>
        <button className="nr-help" type="button" onClick={onAssistance} data-testid="button-resource-assistance"><Globe size={18} /> Asistencia por país</button>
      </div>
      <div className="nr-intro">
        <p className="nr-eyebrow"><span className="nr-eyebrow-line" />RECURSOS GRATUITOS</p>
        <h1 id="nr-heading">Un momento<br className="nr-mobile-break" /> para <em>volver a ti.</em></h1>
        <p className="nr-lede">No hace falta tenerlo todo claro. Elige lo que te vendría bien ahora y empieza por algo pequeño.</p>
        <div className="nr-reassurance"><Shield size={17} /><span>Sin presión, sin juicios. Elige tu propio ritmo.</span></div>
      </div>

      {/* Featured NUXA KIDS unit entry (Fase 1) */}
      <article
        aria-labelledby="nuxa-kids-entry-title"
        className="mb-8 rounded-[1.5rem] border border-[#b9dac8] bg-gradient-to-br from-[#ecf8f2] via-[#f7fbf5] to-[#fff7e8] p-5 shadow-xs sm:p-7"
        data-testid="card-nuxa-kids-entry"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8ec6aa] bg-white/90 px-3 py-1 text-[11px] font-bold tracking-[0.12em] text-[#175553]">
                <GraduationCap size={14} aria-hidden="true" />
                {kt.badge}
              </span>
              <span className="rounded-full bg-[#e3f2ea] px-2.5 py-0.5 text-[11px] font-semibold text-[#175553]">
                {kt.readingModuleTitle}
              </span>
            </div>
            <h2 id="nuxa-kids-entry-title" className="mt-3 text-2xl font-bold tracking-tight text-[#143d3c] sm:text-3xl">
              {kt.title}
            </h2>
            <p className="mt-1 text-base font-semibold text-[#2b655e]">
              {kt.subtitle}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#4b6763]">
              {kt.description}
            </p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
              <span className="rounded-full border border-[#c7e0d4] bg-white/90 px-2.5 py-1 text-[#174f50]">
                {kt.profiles.kids.label}
              </span>
              <span className="rounded-full border border-[#e7d4b3] bg-white/90 px-2.5 py-1 text-[#7b5211]">
                {kt.profiles.parents.label}
              </span>
              <span className="rounded-full border border-[#cbd5ea] bg-white/90 px-2.5 py-1 text-[#253c6c]">
                {kt.profiles.professionals.label}
              </span>
            </div>
          </div>
          <div className="flex flex-col gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpen("nuxa-kids")}
              data-testid="card-nuxa-kids"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#174f50] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#103d3f] cursor-pointer"
            >
              {kt.enterCta}
              <ArrowRight size={17} aria-hidden="true" />
            </button>
            <Link
              href="/secondary"
              data-testid="link-nuxa-secondary-from-resources"
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#8ec6aa] bg-white/90 px-5 py-2 text-xs font-bold text-[#143d3c] transition-colors hover:bg-[#e8f4ee]"
            >
              NUXA SECONDARY · ESO (12–16)
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </article>
      <div className="nr-needs" aria-label="Filtrar recursos por necesidad">
        {needs.map(({ label, icon: Icon, note }) => (
          <button key={label} className={`nr-need ${need === label ? "is-selected" : ""}`} type="button" aria-pressed={need === label} onClick={() => setNeed(label)}>
            <span className="nr-need-icon"><Icon size={19} /></span>
            <span className="nr-need-copy"><strong>{label}</strong><small>{note}</small></span><ArrowRight className="nr-need-arrow" size={17} />
          </button>
        ))}
      </div>
      <section className="nr-library" aria-labelledby="nr-category">
        <div className="nr-section-heading"><div><p className="nr-kicker">AQUÍ Y AHORA</p><h2 id="nr-category">{need}</h2></div><span className="nr-count" role="status">{visible.length} recursos</span></div>
        <div className="nr-cards">
          {visible.map(item => {
            const Icon = item.icon;
            return <article key={item.id} className={`nr-card nr-tone-${item.tone}`}>
              <div className="nr-card-top"><span className="nr-card-icon"><Icon size={21} /></span><span className="nr-time"><Clock size={13} />{item.time}</span></div>
              <h3>{item.title}</h3><p>{item.description}</p>
              <button className="nr-card-action" type="button" onClick={() => onOpen(item.id)} data-testid={`card-${item.id}`} aria-label={`Abrir ${item.title}`}>Abrir recurso<ArrowRight size={16} /></button>
            </article>;
          })}
        </div>
        <p className="nr-soft-note"><Leaf size={15} /> Puedes volver a elegir otra cosa en cualquier momento.</p>
      </section>
      <ResourceOverview onOpen={onOpen} onAssistance={onAssistance} onSelectNeed={handleSelectNeed} />
      <aside className="nr-boundary">
        <Heart size={24} aria-hidden="true" />
        <div><strong>Un espacio de bienestar, no una consulta clínica.</strong><p>Si necesitas asistencia, consulta el directorio internacional. En una emergencia, contacta con los servicios locales.</p>
          <button className="nr-card-action" type="button" onClick={onAssistance}>Consultar asistencia por país<Globe size={16} /></button>
        </div>
      </aside>
      <div className="nr-record-note"><Calendar size={18} /><p>Tu racha: <strong data-testid="streak-count">{streak}</strong> días. Los registros y diarios se conservan en este navegador, no se sincronizan entre dispositivos.</p></div>
    </section>
  );
}
