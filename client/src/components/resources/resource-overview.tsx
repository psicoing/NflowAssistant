import {
  ArrowRight,
  Brain,
  Briefcase,
  Calculator,
  ChevronRight,
  ClipboardCheck,
  Heart,
  Shield,
  Sparkles,
  Star,
  Sun,
  Wind,
} from "lucide-react";
import { Link } from "wouter";
import type { Need, ResourceAction } from "./resource-catalogue";

type OverviewTool = {
  name: string;
  desc: string;
  icon: string;
  action: ResourceAction | "assistance";
};

type OverviewCategory = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  need: Need;
  icon: typeof Wind;
  tone: "mint" | "lilac" | "sand" | "rose";
  tools: OverviewTool[];
};

const overviewCategories: OverviewCategory[] = [
  {
    id: "regulacion",
    title: "Regulación emocional",
    subtitle: "Cuando necesitas calmarte",
    description:
      "Técnicas guiadas para gestionar la ansiedad, el estrés o la activación emocional en el momento. No necesitas experiencia previa.",
    need: "Calmarme",
    icon: Wind,
    tone: "mint",
    tools: [
      {
        name: "Respiración guiada",
        desc: "3 técnicas: 4-7-8, Box Breathing, Coherencia cardíaca",
        icon: "🌬️",
        action: "breathing",
      },
      {
        name: "Estimulación bilateral",
        desc: "Movimiento visual tipo EMDR para regulación emocional",
        icon: "👁️",
        action: "bilateral",
      },
      {
        name: "Grounding 5-4-3-2-1",
        desc: "Anclaje sensorial progresivo para momentos de desconexión",
        icon: "🖐️",
        action: "grounding",
      },
      {
        name: "Desahogo que desaparece",
        desc: "Escribe sin filtro y bórralo al instante sin dejar rastro",
        icon: "🪶",
        action: "ephemeral-vent",
      },
    ],
  },
  {
    id: "autoconocimiento",
    title: "Autoconocimiento",
    subtitle: "Conocerte mejor cada día",
    description:
      "Herramientas para observar tus emociones, detectar patrones y entender cómo te sientes a lo largo del tiempo.",
    need: "Entender emociones",
    icon: Brain,
    tone: "lilac",
    tools: [
      {
        name: "Registro emocional",
        desc: "Registra cómo te sientes cada día con emojis y notas",
        icon: "😊",
        action: "emotional-log",
      },
      {
        name: "Calendario de emociones",
        desc: "Visualiza tu historia emocional mes a mes",
        icon: "📅",
        action: "emotion-history",
      },
      {
        name: "Evaluaciones profesionales",
        desc: "Tests validados de ansiedad, depresión y autoestima",
        icon: "📋",
        action: "evaluation-ansiedad",
      },
    ],
  },
  {
    id: "habitos",
    title: "Hábitos positivos",
    subtitle: "Construir bienestar a diario",
    description:
      "Pequeñas prácticas diarias que, con constancia, generan cambios reales en tu bienestar emocional.",
    need: "Descansar",
    icon: Sun,
    tone: "sand",
    tools: [
      {
        name: "Diario de gratitud",
        desc: "Escribe 3 cosas positivas cada día",
        icon: "🙏",
        action: "gratitude",
      },
      {
        name: "Afirmaciones diarias",
        desc: "Mensajes positivos para empezar o cerrar tu jornada",
        icon: "✨",
        action: "affirmation",
      },
      {
        name: "Racha diaria",
        desc: "Elemento de gamificación que premia la constancia",
        icon: "🔥",
        action: "emotional-log",
      },
    ],
  },
  {
    id: "momentos-dificiles",
    title: "Momentos difíciles",
    subtitle: "Cuando las cosas no van bien",
    description:
      "Protocolos de actuación para días complicados, señales de alerta y orientación sobre cuándo buscar ayuda profesional.",
    need: "Calmarme",
    icon: Shield,
    tone: "rose",
    tools: [
      {
        name: "Protocolo de mal día",
        desc: "3 pasos de emergencia: respirar, anclarte, actuar",
        icon: "🆘",
        action: "bad-day",
      },
      {
        name: "Señales de alerta",
        desc: "Indicadores de cuándo deberías buscar ayuda profesional",
        icon: "⚠️",
        action: "alerts",
      },
      {
        name: "Líneas de ayuda",
        desc: "Teléfonos y recursos profesionales disponibles 24h",
        icon: "📞",
        action: "assistance",
      },
      {
        name: "Tarjetas para WhatsApp",
        desc: "Avisa cómo estás hoy con una tarjeta amable lista para enviar",
        icon: "💬",
        action: "whatsapp-cards",
      },
    ],
  },
  {
    id: "entorno-laboral",
    title: "Entorno laboral",
    subtitle: "Tu bienestar en el trabajo",
    description:
      "Herramienta de autoevaluación basada en la norma ISO 45003 para identificar riesgos psicosociales en tu entorno de trabajo.",
    need: "Bienestar laboral",
    icon: Briefcase,
    tone: "mint",
    tools: [
      {
        name: "Autocheck ISO 45003",
        desc: "6 preguntas para evaluar el riesgo psicosocial de tu puesto",
        icon: "🏢",
        action: "iso-check",
      },
      {
        name: "Conversaciones difíciles",
        desc: "Tres borradores respetuosos para poner límites o decir que no",
        icon: "🗣️",
        action: "difficult-conversations",
      },
    ],
  },
];

const overviewStats = [
  { icon: Star, value: "100%", label: "Gratuito", desc: "Sin coste oculto ni suscripción" },
  { icon: Shield, value: "0", label: "Registro necesario", desc: "Acceso inmediato, sin crear cuenta" },
  { icon: Heart, value: "15+", label: "Herramientas", desc: "Técnicas validadas y accesibles" },
];

export function ResourceOverview({
  onOpen,
  onAssistance,
  onSelectNeed,
}: {
  onOpen: (action: ResourceAction) => void;
  onAssistance: () => void;
  onSelectNeed: (need: Need) => void;
}) {
  const handleToolClick = (action: ResourceAction | "assistance") => {
    if (action === "assistance") {
      onAssistance();
      return;
    }
    onOpen(action);
  };

  return (
    <section className="nr-overview" aria-labelledby="nr-overview-heading">
      <div className="nr-featured-tools" aria-labelledby="nr-featured-heading">
        <div className="nr-overview-header">
          <span className="nr-overview-badge">
            <ClipboardCheck size={15} aria-hidden="true" />
            Herramientas gratuitas
          </span>
          <h2 id="nr-featured-heading">Evaluaciones rápidas y calculadoras</h2>
          <p>Sin registro. Sin tarjeta. Úsalas ahora mismo.</p>
        </div>

        <div className="nr-featured-grid">
          <Link href="/test-bienestar" className="nr-featured-card nr-tone-mint" data-testid="card-test-bienestar">
            <span className="nr-card-icon">
              <ClipboardCheck size={22} aria-hidden="true" />
            </span>
            <h3>Test de Bienestar Emocional</h3>
            <p>
              16 preguntas basadas en PHQ-9 y GAD-7. Recibe tu informe personalizado de estado de ánimo y ansiedad en 5 minutos.
            </p>
            <div className="nr-featured-tags">
              <span>16 preguntas</span>
              <span>5 minutos</span>
              <span className="is-free">✓ Gratis</span>
            </div>
            <span className="nr-card-action">
              Empezar el test
              <ArrowRight size={16} aria-hidden="true" />
            </span>
          </Link>

          <Link href="/calculadora-burnout" className="nr-featured-card nr-tone-rose" data-testid="card-calculadora-burnout">
            <span className="nr-card-icon">
              <Calculator size={22} aria-hidden="true" />
            </span>
            <h3>Calculadora de Burnout</h3>
            <p>
              Calcula el coste real del burnout en tu empresa: absentismo, presentismo y rotación. Datos para convencer a dirección.
            </p>
            <div className="nr-featured-tags">
              <span>Para empresas</span>
              <span>10 sectores</span>
              <span className="is-free">✓ Gratis</span>
            </div>
            <span className="nr-card-action">
              Calcular ahora
              <ArrowRight size={16} aria-hidden="true" />
            </span>
          </Link>
        </div>
      </div>

      <div className="nr-overview-header">
        <span className="nr-overview-badge">
          <Sparkles size={15} aria-hidden="true" />
          Mapa completo de recursos
        </span>
        <h2 id="nr-overview-heading">¿Qué vas a encontrar?</h2>
        <p>
          5 categorías, más de 15 herramientas. Todas diseñadas para ser sencillas, efectivas e inmediatas.
        </p>
      </div>

      <div className="nr-overview-list">
        {overviewCategories.map((cat, index) => {
          const Icon = cat.icon;
          return (
            <article key={cat.id} className={`nr-overview-cat nr-tone-${cat.tone}`}>
              <div className="nr-overview-cat-head">
                <div className="nr-overview-cat-aside">
                  <span className="nr-card-icon">
                    <Icon size={22} aria-hidden="true" />
                  </span>
                  <span className="nr-overview-step">
                    {String(index + 1).padStart(2, "0")}/05
                  </span>
                </div>
                <div className="nr-overview-cat-body">
                  <div className="nr-overview-cat-title-row">
                    <h3>{cat.title}</h3>
                    <span className="nr-overview-pill">{cat.subtitle}</span>
                  </div>
                  <p className="nr-overview-cat-desc">{cat.description}</p>

                  <div className="nr-overview-tools">
                    {cat.tools.map((tool) => (
                      <button
                        key={tool.name}
                        type="button"
                        className="nr-overview-tool"
                        onClick={() => handleToolClick(tool.action)}
                        data-testid={`overview-tool-${cat.id}-${tool.action}`}
                      >
                        <span className="nr-overview-tool-emoji" aria-hidden="true">
                          {tool.icon}
                        </span>
                        <span className="nr-overview-tool-copy">
                          <strong>{tool.name}</strong>
                          <small>{tool.desc}</small>
                        </span>
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    className="nr-card-action"
                    onClick={() => onSelectNeed(cat.need)}
                    data-testid={`overview-explore-${cat.id}`}
                  >
                    Explorar {cat.title.toLowerCase()}
                    <ChevronRight size={16} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="nr-overview-stats" aria-label="Resumen de acceso a los recursos">
        {overviewStats.map((stat) => {
          const StatIcon = stat.icon;
          return (
            <div key={stat.label} className="nr-overview-stat">
              <span className="nr-overview-stat-icon">
                <StatIcon size={20} aria-hidden="true" />
              </span>
              <div className="nr-overview-stat-value">{stat.value}</div>
              <div className="nr-overview-stat-label">{stat.label}</div>
              <p className="nr-overview-stat-desc">{stat.desc}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
