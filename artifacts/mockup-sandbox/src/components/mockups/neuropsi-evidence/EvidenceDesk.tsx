import { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  CircleHelp,
  FileCheck2,
  Filter,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

type SourceStatus = "A" | "B" | "C";

type SourceRecord = {
  id: string;
  title: string;
  publisher: string;
  family: string;
  status: SourceStatus;
  recommendation: string;
  useNote: string;
  url: string;
};

const sources: SourceRecord[] = [
  { id: "E01", title: "Anxiety disorders", publisher: "OMS", family: "OMS · ansiedad", status: "C", recommendation: "Aclarar el alcance de la reutilización comercial de la síntesis y su uso con IA.", useNote: "La página es pública; no consta aquí una autorización específica para NUXA.", url: "https://www.who.int/news-room/fact-sheets/detail/anxiety-disorders" },
  { id: "E02", title: "Generalized Anxiety Disorder: What You Need to Know", publisher: "NIMH", family: "NIMH · ansiedad", status: "A", recommendation: "Conservar como candidata, documentando cita, exactitud y exclusiones.", useNote: "El NIMH declara el texto de estas publicaciones de dominio público; excluye imágenes y cualquier apariencia de aval.", url: "https://www.nimh.nih.gov/health/publications/generalized-anxiety-disorder-gad" },
  { id: "E03", title: "Panic Disorder: What You Need to Know", publisher: "NIMH", family: "NIMH · pánico", status: "A", recommendation: "Conservar como candidata, sin reutilizar imágenes ni atribuir aval institucional.", useNote: "Permiso declarado para texto; mantener límites de exactitud y cita.", url: "https://www.nimh.nih.gov/health/publications/panic-disorder-when-fear-overwhelms" },
  { id: "E04", title: "Anxiety, fear and panic", publisher: "NHS", family: "NHS · bienestar", status: "B", recommendation: "Revisar la atribución y condiciones para una síntesis traducida.", useNote: "La licencia distingue entre copia y adaptación; una traducción es una adaptación.", url: "https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/feelings-and-symptoms/anxiety-fear-panic/" },
  { id: "E05", title: "Breathing exercises for stress", publisher: "NHS", family: "NHS · bienestar", status: "B", recommendation: "Revisar atribución y alcance de la adaptación.", useNote: "La fuente orienta a respirar suavemente; no respalda todas las técnicas de NUXA.", url: "https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/breathing-exercises-for-stress/" },
  { id: "E06", title: "Insomnia", publisher: "NHS", family: "NHS · bienestar", status: "B", recommendation: "Aclarar atribución y mantenimiento de la síntesis.", useNote: "La próxima revisión editorial no es lo mismo que las reglas para refrescar contenido reutilizado.", url: "https://www.nhs.uk/conditions/insomnia/" },
  { id: "E07", title: "Stress", publisher: "NHS", family: "NHS · bienestar", status: "B", recommendation: "Revisar atribución y presentación de la adaptación española.", useNote: "No presentar una síntesis adaptada como texto aprobado por el NHS.", url: "https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/feelings-and-symptoms/stress/" },
  { id: "E08", title: "GAD and panic in adults: CG113", publisher: "NICE", family: "NICE · ansiedad adulta", status: "C", recommendation: "Prioridad alta: confirmar autorización para uso empresarial de contenidos con IA.", useNote: "La licencia NICE distingue el uso por empresas y señala su vía de sindicación con licencia. La documentación revisada no confirma una autorización para NUXA.", url: "https://www.nice.org.uk/guidance/cg113/chapter/Recommendations" },
  { id: "E09", title: "Doing What Matters in Times of Stress", publisher: "OMS", family: "OMS · estrés", status: "C", recommendation: "Aclarar el permiso comercial para la síntesis utilizada.", useNote: "La publicación indica una licencia no comercial con condiciones específicas.", url: "https://www.who.int/publications/i/item/9789240003927" },
  { id: "E10", title: "Mental health at work", publisher: "OMS", family: "OMS · trabajo", status: "C", recommendation: "Comprobar el permiso que corresponde a este uso comercial.", useNote: "El acceso a la página no acredita una autorización específica de uso con IA.", url: "https://www.who.int/news-room/fact-sheets/detail/mental-health-at-work" },
  { id: "E11", title: "Burn-out an occupational phenomenon", publisher: "OMS", family: "OMS · trabajo", status: "C", recommendation: "Aclarar derechos de la página explicativa; no asumir que aplican licencias de CIE-11.", useNote: "La fecha de la página no está confirmada en el inventario.", url: "https://www.who.int/standards/classifications/frequently-asked-questions/burn-out-an-occupational-phenomenon" },
  { id: "E12", title: "Estrés laboral", publisher: "INSST", family: "INSST · trabajo", status: "A", recommendation: "Conservar como candidata bajo las condiciones de reutilización del INSST.", useNote: "Citar el origen, no alterar el sentido ni insinuar apoyo institucional.", url: "https://www.insst.es/materias/riesgos/riesgos-psicosociales/estres-laboral" },
  { id: "E13", title: "Causes of stress at work", publisher: "HSE", family: "HSE · estrés laboral", status: "A", recommendation: "Conservar como candidata bajo OGL y con atribución.", useNote: "Comprobar que el material usado es de Crown y no una imagen o contenido de terceros.", url: "https://www.hse.gov.uk/stress/causes.htm" },
  { id: "E14", title: "Stress risk assessment", publisher: "HSE", family: "HSE · estrés laboral", status: "A", recommendation: "Conservar como candidata bajo OGL; mantener la jurisdicción británica explícita.", useNote: "Pertenece a la misma guía HSE que E13; dos apartados no son dos estudios independientes.", url: "https://www.hse.gov.uk/stress/risk-assessment.htm" },
  { id: "E15", title: "Psychosocial Risk Factors at Work", publisher: "CCOHS", family: "CCOHS · trabajo", status: "C", recommendation: "Aclarar el uso más allá de la copia interna permitida.", useNote: "Las condiciones consultadas requieren permiso previo para determinados usos externos.", url: "https://www.ccohs.ca/oshanswers/psychosocial/mh/mentalhealth_risk.html" },
  { id: "E16", title: "Bullying in the Workplace", publisher: "CCOHS", family: "CCOHS · trabajo", status: "C", recommendation: "Aclarar autorización y cualquier material de terceros.", useNote: "La ficha está dirigida al entorno laboral canadiense; sus reglas no deben extrapolarse.", url: "https://www.ccohs.ca/oshanswers/psychosocial/bullying.html" },
  { id: "E17", title: "TAG: estrategia de atención inicial", publisher: "GuíaSalud · SESCS", family: "SNS · TAG 641", status: "C", recommendation: "Identificar licencia por obra y aclarar el uso de la síntesis con IA.", useNote: "Buena práctica basada en experiencia y consenso; certeza de evidencia muy baja para este apartado.", url: "https://portal.guiasalud.es/guia-en-capas/gpc_641_trastorno_ansiedad_generalizada_ap/#question-1" },
  { id: "E18", title: "TAG: autocuidado para pacientes", publisher: "GuíaSalud · SESCS", family: "SNS · TAG 641", status: "C", recommendation: "Comprobar aparte los derechos del material de pacientes.", useNote: "Pertenece a la misma familia documental que E17; no es una evidencia clínica independiente.", url: "https://portal.guiasalud.es/egpc/pacientes_641_tag_autocuidado/" },
  { id: "E19", title: "Depresión adulta: evaluación y recomendaciones", publisher: "GuíaSalud · avalia-t", family: "SNS · depresión 534", status: "C", recommendation: "Aclarar los derechos de esta guía y su uso concreto.", useNote: "Edición 2014; revisión de vigencia en mayo de 2023. Las fechas no implican permiso.", url: "https://portal.guiasalud.es/egpc/depresion-adulto-recomendaciones/" },
  { id: "E20", title: "Depresión: información para pacientes", publisher: "GuíaSalud", family: "SNS · depresión 534", status: "C", recommendation: "Aclarar derechos y confirmar cuál versión de pacientes debe usarse.", useNote: "El PDF enlazado mantiene una advertencia de actualización pendiente.", url: "https://portal.guiasalud.es/egpc/pacientes-depresion-adulto-recomendaciones/" },
];

const statusLabel: Record<SourceStatus, string> = {
  A: "Reutilización condicionada",
  B: "Revisar adaptación",
  C: "Permiso por aclarar",
};

const statusTone: Record<SourceStatus, string> = {
  A: "border-[#b8d7c7] bg-[#e8f4ec] text-[#28684e]",
  B: "border-[#ecd4ae] bg-[#fbf2df] text-[#8c5e14]",
  C: "border-[#efc6bd] bg-[#fff0ec] text-[#9b4637]",
};

export default function EvidenceDesk() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"ALL" | SourceStatus>("ALL");
  const [expanded, setExpanded] = useState<string | null>("E08");
  const counts = useMemo(() => ({
    all: sources.length,
    A: sources.filter((source) => source.status === "A").length,
    B: sources.filter((source) => source.status === "B").length,
    C: sources.filter((source) => source.status === "C").length,
  }), []);
  const visibleSources = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("es");
    return sources.filter((source) =>
      (filter === "ALL" || source.status === filter) &&
      (!normalized || `${source.id} ${source.title} ${source.publisher} ${source.family}`.toLocaleLowerCase("es").includes(normalized)),
    );
  }, [filter, query]);

  return (
    <main className="min-h-dvh bg-[#f1f5f0] text-[#172c25]">
      <div className="mx-auto max-w-[1460px] px-4 py-5 sm:px-7 sm:py-8 lg:px-10">
        <header className="flex flex-col gap-5 border-b border-[#dce5dc] pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <div className="grid h-11 w-11 place-items-center rounded-[14px] bg-[#17392d] text-[#c9e8bc]">
              <BookOpen size={21} aria-hidden="true" />
            </div>
            <div>
              <p className="text-[11px] font-bold tracking-[.17em] text-[#4d6e58]">NUXA / NEUROPSI</p>
              <p className="mt-0.5 text-sm font-medium text-[#596c61]">Biblioteca de conocimiento</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full border border-[#d8e3da] bg-white px-3 py-1.5 text-[#597066]">Vista interna · solo lectura</span>
            <span className="flex items-center gap-1.5 rounded-full bg-[#e3ece4] px-3 py-1.5 font-medium text-[#31533c]"><ShieldCheck size={14} aria-hidden="true" />Fuentes documentales</span>
          </div>
        </header>

        <section className="grid gap-6 pb-8 pt-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-end">
          <div>
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[.18em] text-[#527b5c]">
              <Sparkles size={14} aria-hidden="true" /> Procedencia y permisos
            </p>
            <h1 className="mt-3 max-w-[760px] text-[32px] font-semibold leading-[1.12] tracking-[-.045em] text-[#142c23] sm:text-[42px]">
              Conocimiento claro.<br className="hidden sm:block" /> Fuentes bien tratadas.
            </h1>
            <p className="mt-3 max-w-[680px] text-sm leading-6 text-[#5a6b61] sm:text-[15px]">
              Revisa qué aporta cada ficha, qué condiciones constan y qué queda por aclarar antes de ampliar su uso en las respuestas.
            </p>
          </div>
          <div className="rounded-[18px] border border-[#ead3aa] bg-[#fff7e8] p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-[12px] bg-[#f7e7c7] text-[#8b641e]"><AlertCircle size={18} aria-hidden="true" /></span>
              <div>
                <p className="text-sm font-semibold text-[#57411e]">Una prioridad antes de ampliar</p>
                <p className="mt-1.5 text-xs leading-[1.65] text-[#725b35]">El uso empresarial de NICE con IA necesita aclaración específica. Aquí no consta una autorización para NUXA.</p>
                <a className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-[#78561c] hover:underline" href="https://www.nice.org.uk/reusing-our-content/nice-uk-open-content-licence" target="_blank" rel="noreferrer">Ver condiciones NICE <ArrowUpRight size={13} aria-hidden="true" /></a>
              </div>
            </div>
          </div>
        </section>

        <section aria-label="Resumen documental" className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-[18px] border border-[#dce5dc] bg-white px-5 py-4 sm:col-span-3 sm:flex sm:items-center sm:justify-between sm:px-6">
            <div className="flex items-baseline gap-2">
              <span className="text-[33px] font-semibold leading-none tracking-[-.05em] text-[#18392e]">{counts.all}</span>
              <span className="text-sm text-[#5d7166]">fichas revisadas</span>
            </div>
            <p className="mt-2 text-xs text-[#738179] sm:mt-0">Tres grupos de decisión · Las etiquetas no determinan legalidad ni calidad clínica</p>
          </div>
          {(["A", "B", "C"] as const).map((status) => (
            <button
              key={status}
              type="button"
              aria-pressed={filter === status}
              onClick={() => setFilter(filter === status ? "ALL" : status)}
              className={`rounded-[18px] border p-4 text-left transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#51825b] ${statusTone[status]} ${filter === status ? "ring-2 ring-[#315f3b] ring-offset-2 ring-offset-[#f1f5f0]" : ""}`}
            >
              <span className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-[.14em]">Grupo {status}</span>
                <span className="grid h-7 w-7 place-items-center rounded-full bg-white/80 text-xs font-semibold">{counts[status]}</span>
              </span>
              <span className="mt-2 block text-sm font-semibold">{statusLabel[status]}</span>
            </button>
          ))}
        </section>

        <section className="mt-8 overflow-hidden rounded-[20px] border border-[#dbe4dc] bg-white shadow-[0_18px_55px_-46px_#1c3c2970]">
          <div className="flex flex-col gap-4 border-b border-[#e7ede8] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4">
            <div>
              <h2 className="text-lg font-semibold tracking-[-.02em]">Índice de fuentes</h2>
              <p className="mt-0.5 text-xs text-[#728078]">Cada fuente conserva su familia documental y su propio alcance.</p>
            </div>
            <label className="flex min-h-10 items-center gap-2.5 rounded-xl border border-[#dce4dc] bg-[#fafbf9] px-3 text-[#698071] focus-within:border-[#74a47a] focus-within:ring-2 focus-within:ring-[#d9eadd] sm:w-[300px]">
              <Search size={15} aria-hidden="true" />
              <span className="sr-only">Buscar en las fuentes</span>
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar fuente, organismo o familia" className="min-w-0 flex-1 bg-transparent text-xs text-[#1c3428] outline-none placeholder:text-[#829087]" />
              <Filter size={14} aria-hidden="true" className="shrink-0" />
            </label>
          </div>
          <div className="hidden grid-cols-[72px_minmax(0,1.35fr)_minmax(110px,.8fr)_minmax(140px,.9fr)_36px] gap-3 bg-[#f5f8f4] px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[.11em] text-[#77857b] lg:grid">
            <span>Ficha</span><span>Fuente</span><span>Familia</span><span>Revisión</span><span aria-hidden="true" />
          </div>
          <div>
            {visibleSources.length > 0 ? visibleSources.map((source) => {
              const isExpanded = expanded === source.id;
              return (
                <article key={source.id} className="border-t border-[#edf1ed] first:border-t-0">
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => setExpanded(isExpanded ? null : source.id)}
                    className="grid w-full grid-cols-[46px_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3.5 text-left hover:bg-[#fafcf9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#64916b] sm:grid-cols-[58px_minmax(0,1fr)_minmax(110px,.8fr)_36px] sm:px-5"
                  >
                    <span className="font-mono text-[11px] font-semibold text-[#76847b]">{source.id}</span>
                    <span className="min-w-0">
                      <span className="block truncate text-[13px] font-semibold text-[#23382d]">{source.title}</span>
                      <span className="mt-0.5 block text-[11px] text-[#79877e] sm:hidden">{source.publisher} · {source.family}</span>
                    </span>
                    <span className={`hidden w-fit rounded-full border px-2.5 py-1 text-[10px] font-semibold sm:inline-flex ${statusTone[source.status]}`}>{statusLabel[source.status]}</span>
                    <span className="justify-self-end text-[#819087]">
                      {isExpanded ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
                    </span>
                  </button>
                  {isExpanded && (
                    <div className="grid gap-4 bg-[#f7f9f6] px-4 pb-4 pt-1 sm:grid-cols-[minmax(0,1fr)_minmax(190px,.7fr)] sm:px-5 sm:pl-[82px]">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[.12em] text-[#58745e]">Recomendación</p>
                        <p className="mt-1 text-xs leading-[1.7] text-[#495e51]">{source.recommendation}</p>
                        <p className="mt-2 text-xs leading-[1.7] text-[#748078]">{source.useNote}</p>
                      </div>
                      <div className="flex flex-col items-start gap-2.5">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#dfe8df] bg-white px-2.5 py-1 text-[10px] font-medium text-[#5d7164]"><FileCheck2 size={12} aria-hidden="true" />{source.family}</span>
                        <span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold sm:hidden ${statusTone[source.status]}`}>{statusLabel[source.status]}</span>
                        <a className="inline-flex items-center gap-1 text-xs font-semibold text-[#276447] hover:underline" href={source.url} target="_blank" rel="noreferrer">Abrir fuente original <ArrowUpRight size={13} aria-hidden="true" /></a>
                      </div>
                    </div>
                  )}
                </article>
              );
            }) : (
              <div className="px-5 py-12 text-center">
                <CircleHelp size={25} aria-hidden="true" className="mx-auto text-[#789080]" />
                <p className="mt-3 text-sm font-semibold text-[#344d3e]">No encontramos esa fuente</p>
                <p className="mt-1 text-xs text-[#718078]">Prueba con el identificador, el organismo o parte del título.</p>
                <button type="button" onClick={() => { setQuery(""); setFilter("ALL"); }} className="mt-4 rounded-lg border border-[#cddbcf] px-3 py-1.5 text-xs font-semibold text-[#326247] hover:bg-[#edf4ee] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#51825b]">Limpiar búsqueda y filtros</button>
              </div>
            )}
          </div>
          <footer className="flex flex-col gap-2 border-t border-[#e7ede8] bg-[#fbfcfa] px-4 py-3 text-[10px] leading-relaxed text-[#78857c] sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <span className="flex items-center gap-1.5"><Check size={13} aria-hidden="true" className="text-[#52815b]" />Consulta documental · sin cambios aplicados</span>
            <span>{visibleSources.length} de {counts.all} fichas · Solo fuentes registradas</span>
          </footer>
        </section>
        <p className="mx-auto mt-5 max-w-4xl text-center text-[10px] leading-relaxed text-[#829087]">
          Prototipo visual de revisión interna. Los grupos describen prioridades propuestas; no son una conclusión legal ni una garantía de permiso, incumplimiento, validación clínica o respaldo institucional.
        </p>
      </div>
    </main>
  );
}
