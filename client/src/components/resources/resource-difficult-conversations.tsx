import { useState } from "react";
import { ArrowLeft, Check, Copy, MessageCircle, Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import "./novel-tools.css";

type SituationKey =
  | "limite-cercano"
  | "decir-no-trabajo"
  | "pedir-espacio"
  | "tras-discusion"
  | "pedir-ayuda"
  | "contar-mal-momento";

type SituationTemplate = {
  id: SituationKey;
  title: string;
  subtitle: string;
  defaultPerson: string;
  defaultNeed: string;
  tip: string;
  build: (person: string, need: string) => {
    soft: string;
    balanced: string;
    firm: string;
  };
};

const situations: SituationTemplate[] = [
  {
    id: "limite-cercano",
    title: "Poner un límite a alguien cercano",
    subtitle: "Cuidar la relación sin ceder en lo que te hace daño",
    defaultPerson: "contigo",
    defaultNeed: "que respetemos este límite a partir de ahora",
    tip: "Habla en primera persona (lo que tú necesitas) y evita abrir un juicio sobre las intenciones de la otra persona.",
    build: (person, need) => ({
      soft: `Te quiero y valoro mucho nuestra relación, ${person}. Precisamente por eso necesito ser honesto/a: me ayudaría mucho ${need}.`,
      balanced: `Quiero cuidar cómo nos llevamos, ${person}, y para mí es importante ${need}. Te lo digo con calma para que podamos entendernos mejor.`,
      firm: `Necesito ser claro/a, ${person}: no puedo seguir así y necesito ${need}. Prefiero decírtelo de frente y con respeto.`,
    }),
  },
  {
    id: "decir-no-trabajo",
    title: "Decir que no en el trabajo",
    subtitle: "Frenar una sobrecarga con criterio profesional",
    defaultPerson: "en este momento",
    defaultNeed: "priorizar las entregas que ya tengo abiertas",
    tip: "Proponer una alternativa de plazo o preguntar qué tarea se pospone convierte un 'no' en una decisión organizada.",
    build: (person, need) => ({
      soft: `Me encantaría poder asumir esto también, ${person}, pero ahora mismo voy al límite y necesito ${need}. ¿Podemos revisarlo para más adelante?`,
      balanced: `Para hacerlo con calidad, ${person}, ahora no puedo sumar esta tarea porque necesito ${need}. Si es urgente, dime qué dejamos en segundo plano.`,
      firm: `Ahora mismo no tengo capacidad para asumir esto, ${person}; necesito ${need}. Podemos planificarlo cuando cierre lo pendiente.`,
    }),
  },
  {
    id: "pedir-espacio",
    title: "Pedir espacio sin herir",
    subtitle: "Explicar que necesitas pausa sin que parezca rechazo",
    defaultPerson: "ahora",
    defaultNeed: "unas horas de tranquilidad para despejarme",
    tip: "Añadir cuándo volverás a hablar reduce la incertidumbre de la otra persona y evita malentendidos.",
    build: (person, need) => ({
      soft: `No pasa nada malo entre nosotros, ${person}. Solo estoy un poco saturado/a y necesito ${need}; en cuanto recargue pilas te escribo.`,
      balanced: `Hoy tengo la cabeza muy cargada, ${person}, y necesito ${need}. Te aviso para que sepas que estoy bien, solo bajando el ritmo.`,
      firm: `Necesito ${need}, ${person}. No es nada personal, simplemente hoy no puedo estar disponible y prefiero avisarte con claridad.`,
    }),
  },
  {
    id: "tras-discusion",
    title: "Hablar después de una discusión",
    subtitle: "Retomar el tema en frío sin volver a escalar",
    defaultPerson: "lo que pasó antes",
    defaultNeed: "hablarlo despacio y escucharnos sin interrupciones",
    tip: "Empieza reconociendo que quieres entenderos, no ganar la discusión.",
    build: (person, need) => ({
      soft: `Me quedé pensando en ${person} y no me gusta cómo acabamos. Cuando te venga bien, me gustaría ${need}.`,
      balanced: `Ya en frío sobre ${person}, creo que ambos nos tensamos. Me gustaría ${need} para buscar una salida que nos sirva a los dos.`,
      firm: `No quiero dejar en el aire ${person}, pero tampoco discutir igual. Si te parece bien, propongo ${need}.`,
    }),
  },
  {
    id: "pedir-ayuda",
    title: "Pedir ayuda cuando vas saturado/a",
    subtitle: "Compartir carga antes de agotarte del todo",
    defaultPerson: "esta semana",
    defaultNeed: "que me eches una mano con una parte de lo que llevo encima",
    tip: "Cuanto más concreta sea la ayuda que pides, más fácil es para la otra persona decirte que sí.",
    build: (person, need) => ({
      soft: `Me cuesta pedirlo, pero ${person} estoy notando que no llego a todo. ¿Te importaría ${need}? Me daría un respiro enorme.`,
      balanced: `Voy bastante desbordado/a ${person} y necesito repartir un poco la carga. ¿Podrías ${need}?`,
      firm: `Necesito apoyo concreto ${person}: no puedo con todo solo/a y te pido ${need}.`,
    }),
  },
  {
    id: "contar-mal-momento",
    title: "Contar que no estás pasando un buen momento",
    subtitle: "Abrirte con alguien de confianza sin tener que explicarlo todo",
    defaultPerson: "últimamente",
    defaultNeed: "que simplemente me escuches un rato sin buscar soluciones rápidas",
    tip: "Decir de entrada si buscas escucha o consejo evita respuestas bienintencionadas que a veces abruman.",
    build: (person, need) => ({
      soft: `Quería contarte que ${person} no estoy en mi mejor momento. No hace falta arreglar nada ahora, solo me vendría bien ${need}.`,
      balanced: `Prefiero ser sincero/a contigo: ${person} me está costando más de lo normal. Hoy me ayudaría ${need}.`,
      firm: `No estoy bien ${person} y me cuesta llevarlo en silencio. Te lo cuento porque confío en ti y necesito ${need}.`,
    }),
  },
];

export function ResourceDifficultConversations({ onBack }: { onBack: () => void }) {
  const { toast } = useToast();
  const [selectedId, setSelectedId] = useState<SituationKey>("limite-cercano");
  const [personInput, setPersonInput] = useState("");
  const [needInput, setNeedInput] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const current = situations.find((s) => s.id === selectedId) || situations[0];
  const person = personInput.trim() || current.defaultPerson;
  const need = needInput.trim() || current.defaultNeed;
  const variants = current.build(person, need);

  const items = [
    { key: "soft", label: "Suave y cercana", hint: "Cuida mucho el tono y el vínculo", text: variants.soft },
    { key: "balanced", label: "Equilibrada y clara", hint: "Directa y respetuosa", text: variants.balanced },
    { key: "firm", label: "Firme y breve", hint: "Sin dar demasiadas explicaciones", text: variants.firm },
  ];

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      toast({ title: "Frase copiada", description: "Lista para pegarla o adaptarla a tu manera." });
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      toast({ title: "No se pudo copiar", description: "Puedes seleccionarla y copiarla manualmente.", variant: "destructive" });
    }
  };

  const getWhatsAppUrl = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`;

  return (
    <main className="nuxa-tool-main">
      <button className="nt-back" type="button" onClick={onBack} data-testid="button-back-to-main">
        <ArrowLeft size={18} />
        Volver a recursos
      </button>

      <div className="nt-heading">
        <p className="nt-eyebrow">COMUNICACIÓN CON CALMA</p>
        <h1>
          Borrador de <em>conversaciones difíciles</em>
        </h1>
        <p>
          Elige la situación y obtén tres formas respetuosas de decir lo que necesitas antes de hablar o escribir.
        </p>
      </div>

      <section className="nt-surface" aria-label="Generador de borradores para conversaciones difíciles">
        <span className="nt-label">1. ¿Qué situación quieres preparar?</span>
        <div className="nt-situation-grid">
          {situations.map((sit) => (
            <button
              key={sit.id}
              type="button"
              className={`nt-situation-btn ${selectedId === sit.id ? "is-active" : ""}`}
              onClick={() => {
                setSelectedId(sit.id);
                setPersonInput("");
                setNeedInput("");
              }}
              aria-pressed={selectedId === sit.id}
              data-testid={`situation-${sit.id}`}
            >
              <strong>{sit.title}</strong>
              <small>{sit.subtitle}</small>
            </button>
          ))}
        </div>

        <div className="nt-field-grid">
          <div>
            <label className="nt-label" htmlFor="nt-person">
              2. Contexto o persona (opcional)
            </label>
            <input
              id="nt-person"
              className="nt-input"
              type="text"
              value={personInput}
              onChange={(e) => setPersonInput(e.target.value)}
              placeholder={`Ej.: ${current.defaultPerson}`}
            />
          </div>
          <div>
            <label className="nt-label" htmlFor="nt-need">
              3. Qué necesitas en concreto (opcional)
            </label>
            <input
              id="nt-need"
              className="nt-input"
              type="text"
              value={needInput}
              onChange={(e) => setNeedInput(e.target.value)}
              placeholder={`Ej.: ${current.defaultNeed}`}
            />
          </div>
        </div>

        <div className="nt-variants">
          {items.map((item) => (
            <article key={item.key} className="nt-variant-card">
              <div className="nt-variant-head">
                <span className="nt-variant-badge">{item.label}</span>
                <span className="nt-variant-hint">{item.hint}</span>
              </div>
              <p className="nt-variant-text">{item.text}</p>
              <div className="nt-variant-actions">
                <button
                  type="button"
                  className="nt-btn-secondary"
                  onClick={() => handleCopy(item.key, item.text)}
                  data-testid={`copy-variant-${item.key}`}
                >
                  {copiedKey === item.key ? <Check size={15} /> : <Copy size={15} />}
                  {copiedKey === item.key ? "Copiada" : "Copiar frase"}
                </button>
                <a
                  href={getWhatsAppUrl(item.text)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nt-btn-whatsapp"
                  data-testid={`whatsapp-variant-${item.key}`}
                >
                  <Send size={15} />
                  Abrir en WhatsApp
                </a>
              </div>
            </article>
          ))}
        </div>

        <div className="nt-tip-box">
          <strong>Consejo práctico:</strong> {current.tip}
        </div>
      </section>

      <p className="nt-footer-note">
        <MessageCircle size={13} style={{ display: "inline", marginRight: 5, verticalAlign: "middle" }} />
        NUXA · Puedes adaptar cualquier palabra para que suene completamente tuya.
      </p>
    </main>
  );
}
