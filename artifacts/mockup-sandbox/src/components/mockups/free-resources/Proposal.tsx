import { useMemo, useState, type CSSProperties } from "react";
import {
  Activity, ArrowRight, BookOpen, BriefcaseBusiness, CalendarDays, Check,
  ChevronDown, CircleHelp, Clock3, Heart, Leaf, Moon, NotebookPen,
  ShieldCheck, Sparkles, Target, Waves, X,
} from "lucide-react";
import { Breathing } from "./Breathing";
import "./_proposal.css";

type Need = "Calmarme" | "Entender emociones" | "Descansar" | "Bienestar laboral";
type Resource = {
  title: string;
  description: string;
  category: Need;
  time: string;
  icon: typeof Activity;
  tone: string;
  preview: string;
};

const resources: Resource[] = [
  {
    title: "Respiración guiada",
    description: "Tres ritmos para acompañar tu respiración, a tu manera.",
    category: "Calmarme", time: "A tu ritmo", icon: Activity, tone: "mint",
    preview: "Elige 4-7-8, respiración cuadrada 4/4/4/4 o coherencia 5/5. Puedes comenzar, pausar y reiniciar cuando lo necesites.",
  },
  {
    title: "Grounding 5-4-3-2-1",
    description: "Un recorrido sensorial para volver al momento presente.",
    category: "Calmarme", time: "5 pasos", icon: Target, tone: "sand",
    preview: "La guía recorre cinco sentidos para observar lo que te rodea. Puedes seguir los pasos sin necesidad de escribir nada.",
  },
  {
    title: "Día Malo",
    description: "Una guía suave para cuando hoy se siente cuesta arriba.",
    category: "Calmarme", time: "Guía breve", icon: Heart, tone: "rose",
    preview: "Un protocolo de apoyo con primeros pasos sencillos para atravesar un momento difícil. No sustituye atención profesional.",
  },
  {
    title: "Estimulación bilateral",
    description: "Un punto visual alterna de lado a lado para acompañarte.",
    category: "Calmarme", time: "A tu ritmo", icon: Waves, tone: "lilac",
    preview: "La herramienta original ofrece tapping visual alterno para regulación emocional. Si no te resulta cómodo, puedes parar.",
  },
  {
    title: "Registro emocional",
    description: "Haz una pausa y pon nombre a cómo te sientes hoy.",
    category: "Entender emociones", time: "30 segundos", icon: NotebookPen, tone: "rose",
    preview: "Una invitación a elegir una emoción y reflexionar. En esta propuesta no se guarda ninguna respuesta.",
  },
  {
    title: "Historial emocional",
    description: "Una vista de calendario para tus registros emocionales.",
    category: "Entender emociones", time: "Calendario", icon: CalendarDays, tone: "mint",
    preview: "La herramienta original presenta los registros en un calendario mensual. Esta maqueta no contiene ni conserva registros.",
  },
  {
    title: "Rueda de emociones",
    description: "Explora matices y encuentra palabras para lo que sientes.",
    category: "Entender emociones", time: "24 emociones", icon: Target, tone: "lilac",
    preview: "Una rueda inspirada en Plutchik ayuda a explorar 24 emociones. La ficha es solo una vista previa visual.",
  },
  {
    title: "Afirmación del día",
    description: "Una frase amable para empezar desde donde estás.",
    category: "Entender emociones", time: "1 minuto", icon: Sparkles, tone: "sand",
    preview: "La herramienta original muestra una afirmación diaria. Esta propuesta no personaliza ni registra tus visitas.",
  },
  {
    title: "Meditaciones guiadas",
    description: "Cuatro meditaciones narradas para calma, sueño y autoestima.",
    category: "Descansar", time: "Audio guiado", icon: Moon, tone: "lilac",
    preview: "La biblioteca original incluye cuatro meditaciones narradas. Aquí puedes ver la ficha; no se reproduce audio.",
  },
  {
    title: "Programas de 7 días",
    description: "Guías con un ejercicio diario para sueño, ansiedad o autoestima.",
    category: "Descansar", time: "3 programas", icon: CalendarDays, tone: "mint",
    preview: "El catálogo existente incluye programas de siete días para ansiedad, sueño y autoestima. Esta vista no lleva seguimiento.",
  },
  {
    title: "Diario de gratitud",
    description: "Una pausa para reconocer tres cosas positivas del día.",
    category: "Descansar", time: "3 apuntes", icon: BookOpen, tone: "sand",
    preview: "La herramienta existente propone escribir tres cosas positivas. En esta maqueta no hay campos ni se guarda contenido.",
  },
  {
    title: "Mapa de estrés corporal",
    description: "Observa dónde notas tensión y explora ejercicios guiados.",
    category: "Bienestar laboral", time: "10 zonas", icon: Activity, tone: "rose",
    preview: "La herramienta original ofrece 10 zonas y 20 ejercicios paso a paso para hacer desde el puesto de trabajo.",
  },
  {
    title: "Autochequeo ISO 45003",
    description: "Una revisión orientativa sobre bienestar psicosocial laboral.",
    category: "Bienestar laboral", time: "Autochequeo", icon: BriefcaseBusiness, tone: "mint",
    preview: "El recurso existente es un autochequeo de riesgo psicosocial en el trabajo. Esta ficha no evalúa ni calcula resultados.",
  },
];

const needs: { label: Need; icon: typeof Leaf; note: string }[] = [
  { label: "Calmarme", icon: Waves, note: "Un paso amable, ahora" },
  { label: "Entender emociones", icon: Heart, note: "Poner palabras a lo que pasa" },
  { label: "Descansar", icon: Moon, note: "Bajar el ritmo un momento" },
  { label: "Bienestar laboral", icon: BriefcaseBusiness, note: "Cuidarte también en el trabajo" },
];

export function Proposal() {
  const [need, setNeed] = useState<Need>("Calmarme");
  const [activeResource, setActiveResource] = useState<Resource | null>(null);
  const [showBreathing, setShowBreathing] = useState(false);
  const visibleResources = useMemo(() => resources.filter((item) => item.category === need), [need]);

  if (showBreathing) return <Breathing onBack={() => setShowBreathing(false)} />;

  return (
    <div className="nuxa-resources">
      <header className="nr-topbar">
        <div className="nr-brand" aria-label="NUXA">
          <span className="nr-brand-mark">n</span><span>NUXA</span>
        </div>
        <div className="nr-top-note"><span className="nr-status-dot" /> Un espacio para hacer una pausa</div>
        <button className="nr-help" type="button" onClick={() => setActiveResource({
          title: "Líneas de asistencia", category: "Calmarme", time: "Información", icon: CircleHelp, tone: "mint",
          description: "Los recursos de bienestar no sustituyen la atención profesional ni los servicios de emergencia.",
          preview: "Ejemplo de la información que ya ofrece NUXA para España: Emergencias, 112. Teléfono de la Esperanza, 717 003 717. En la integración se conservará el directorio internacional existente y su consulta por país; no se sustituyen sus teléfonos por este ejemplo visual.",
        })} aria-label="Consultar información de asistencia"><CircleHelp size={19} /><span>Asistencia</span></button>
      </header>

      <main className="nr-main">
        <section className="nr-intro" aria-labelledby="nr-heading">
          <p className="nr-eyebrow"><span className="nr-eyebrow-line" /> RECURSOS GRATUITOS</p>
          <h1 id="nr-heading">Un momento<br className="nr-mobile-break" /> para <em>volver a ti.</em></h1>
          <p className="nr-lede">No hace falta tenerlo todo claro. Elige lo que te vendría bien ahora y empieza por algo pequeño.</p>
          <div className="nr-reassurance"><ShieldCheck size={17} /><span>Sin presión, sin juicios. Elige tu propio ritmo.</span></div>
        </section>

        <section className="nr-needs" aria-label="Filtrar recursos por necesidad">
          {needs.map(({ label, icon: Icon, note }) => (
            <button key={label} className={`nr-need ${need === label ? "is-selected" : ""}`} type="button"
              aria-pressed={need === label} onClick={() => { setNeed(label); setActiveResource(null); }}>
              <span className="nr-need-icon"><Icon size={19} strokeWidth={1.8} /></span>
              <span className="nr-need-copy"><strong>{label}</strong><small>{note}</small></span>
              <ArrowRight className="nr-need-arrow" size={17} />
            </button>
          ))}
        </section>

        <section className="nr-library" aria-live="polite">
          <div className="nr-section-heading">
            <div><p className="nr-kicker">AQUÍ Y AHORA</p><h2>{need}</h2></div>
            <span className="nr-count">{visibleResources.length} recursos</span>
          </div>
          <div className="nr-cards">
            {visibleResources.map((item, index) => {
              const Icon = item.icon;
              const isBreathing = item.title === "Respiración guiada";
              return (
                <article className={`nr-card nr-tone-${item.tone}`} key={item.title} style={{ "--card-index": index } as CSSProperties}>
                  <div className="nr-card-top"><span className="nr-card-icon"><Icon size={21} strokeWidth={1.7} /></span><span className="nr-time"><Clock3 size={13} />{item.time}</span></div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <button className="nr-card-action" type="button" onClick={() => isBreathing ? setShowBreathing(true) : setActiveResource(item)}>
                    {isBreathing ? "Abrir herramienta" : "Ver recurso"}<ArrowRight size={16} />
                  </button>
                </article>
              );
            })}
          </div>
          <p className="nr-soft-note"><Leaf size={15} /> Puedes volver a elegir otra cosa en cualquier momento.</p>
        </section>

        <aside className="nr-boundary">
          <div className="nr-boundary-icon"><Heart size={19} /></div>
          <div><strong>Esto es un espacio de bienestar, no una consulta clínica.</strong><p>Si necesitas apoyo profesional, puedes buscar atención adecuada a tu situación.</p></div>
          <ChevronDown size={17} className="nr-boundary-chevron" aria-hidden="true" />
        </aside>
        <footer className="nr-footer"><span>NUXA · A tu ritmo</span><span>Propuesta visual · sin guardar datos</span></footer>
      </main>

      {activeResource && (
        <div className="nr-modal-backdrop" onKeyDown={(event) => { if (event.key === "Escape") setActiveResource(null); }} onMouseDown={(event) => { if (event.target === event.currentTarget) setActiveResource(null); }}>
          <section className="nr-modal" role="dialog" aria-modal="true" aria-labelledby="nr-modal-title">
            <button className="nr-modal-close" type="button" autoFocus onClick={() => setActiveResource(null)} aria-label="Cerrar ficha"><X size={19} /></button>
            <span className={`nr-modal-icon nr-tone-${activeResource.tone}`}><activeResource.icon size={23} /></span>
            <p className="nr-kicker">VISTA PREVIA · {activeResource.category.toUpperCase()}</p>
            <h2 id="nr-modal-title">{activeResource.title}</h2>
            <p className="nr-modal-description">{activeResource.description}</p>
            <div className="nr-preview-copy"><p>{activeResource.preview}</p></div>
            <p className="nr-modal-footnote"><ShieldCheck size={15} /> Propuesta visual. No se guardan datos.</p>
            <button className="nr-modal-done" type="button" onClick={() => setActiveResource(null)}><Check size={17} /> Entendido</button>
          </section>
        </div>
      )}
    </div>
  );
}

export default Proposal;
