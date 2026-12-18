import { useState } from "react";
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Compass,
  Layers,
  ListChecks,
  Sparkles,
} from "lucide-react";

type BlockType =
  | "organization"
  | "synthesis"
  | "review_checklist"
  | "time_management"
  | "self_knowledge";

interface ExerciseSession {
  id: number;
  blockType: string;
  title: string;
  completedAt: string;
}

const SYNTHESIS_ITEMS = [
  {
    level: "Nivel 1 · Idea principal",
    text: "La fotosíntesis es el proceso mediante el cual las plantas transforman la energía solar, el agua y el dióxido de carbono en nutrientes y oxígeno. Aunque suele estudiarse junto con los tipos de hojas, su función esencial es producir energía para la planta y liberar oxígeno al ambiente.",
    question: "¿Qué frase resume la idea esencial del párrafo?",
    options: [
      "Existen muchos tipos de hojas diferentes en la naturaleza.",
      "La fotosíntesis permite a las plantas fabricar nutrientes y liberar oxígeno usando luz solar.",
      "El dióxido de carbono solo aparece durante el invierno.",
    ],
    correct: 1,
    explanation:
      "Separar lo esencial (qué hace la fotosíntesis) del detalle secundario (los tipos de hojas) evita resúmenes largos e imprecisos.",
  },
  {
    level: "Nivel 2 · Responder exactamente a la pregunta",
    text: "Pregunta de examen: «Cita DOS causas económicas de la Revolución Industrial en Gran Bretaña y explica brevemente una de ellas».",
    question: "¿Cuál de estas respuestas cumple EXACTAMENTE lo que pide el enunciado?",
    options: [
      "La Revolución Industrial fue muy importante en el siglo XVIII y cambió las ciudades europeas.",
      "Causas: 1) Acumulación de capital procedente del comercio y 2) Existencia de recursos como el carbón. El carbón permitió alimentar las máquinas de vapor de forma constante.",
      "Había muchas fábricas textiles y el ferrocarril llegó más tarde en el siglo XIX.",
    ],
    correct: 1,
    explanation:
      "Antes de escribir, subraya los verbos del enunciado («Cita DOS» + «explica UNA»). Así evitas quedarte a medias aunque te sepas el tema.",
  },
];

const CHECKLIST_ITEMS = [
  "¿He contestado todas las preguntas?",
  "¿He respondido exactamente a lo que me preguntaban?",
  "¿He incluido las ideas principales?",
  "¿He revisado los errores?",
  "¿He comprobado que no falta ninguna página?",
  "¿He entregado el trabajo?",
];

export function SecondaryExercises({
  sessions,
  onSaveSession,
  saving,
}: {
  sessions: ExerciseSession[];
  onSaveSession: (payload: {
    blockType: BlockType;
    title: string;
    responsesJson: Record<string, unknown>;
  }) => Promise<void>;
  saving: boolean;
}) {
  const [activeBlock, setActiveBlock] = useState<BlockType>("organization");
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  // Block 1: Organization
  const [orgSubject, setOrgSubject] = useState("");
  const [orgGoal, setOrgGoal] = useState("");
  const [orgFirstStep, setOrgFirstStep] = useState("");

  // Block 2: Synthesis
  const [synthIdx, setSynthIdx] = useState(0);
  const [synthChoice, setSynthChoice] = useState<number | null>(null);
  const [synthChecked, setSynthChecked] = useState(false);

  // Block 3: Review checklist
  const [checkWorkTitle, setCheckWorkTitle] = useState("");
  const [checkedMap, setCheckedMap] = useState<boolean[]>(
    CHECKLIST_ITEMS.map(() => false),
  );

  // Block 4: Time management
  const [timeTask, setTimeTask] = useState("");
  const [timeEstimated, setTimeEstimated] = useState("25");
  const [timeActual, setTimeActual] = useState("30");
  const [timeDistraction, setTimeDistraction] = useState("");

  // Block 5: Self-knowledge (private to student)
  const [skEasy, setSkEasy] = useState("");
  const [skHard, setSkHard] = useState("");
  const [skHelps, setSkHelps] = useState("");
  const [skStrategy, setSkStrategy] = useState("");

  const notifySaved = (msg: string) => {
    setSavedBanner(msg);
    window.setTimeout(() => setSavedBanner(null), 3500);
  };

  const blocks: { id: BlockType; label: string; short: string; icon: typeof ListChecks }[] = [
    { id: "organization", label: "1. Organización", short: "Planificar en bloques", icon: ListChecks },
    { id: "synthesis", label: "2. Síntesis", short: "Ideas clave y enunciados", icon: Layers },
    { id: "review_checklist", label: "3. Revisión", short: "Checklist antes de entregar", icon: ClipboardCheck },
    { id: "time_management", label: "4. Tiempo", short: "Estimar y priorizar", icon: Clock },
    { id: "self_knowledge", label: "5. Autoconocimiento", short: "Cómo aprendo mejor", icon: Compass },
  ];

  const countFor = (b: BlockType) => sessions.filter((s) => s.blockType === b).length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
        {blocks.map((b) => {
          const Icon = b.icon;
          const active = activeBlock === b.id;
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => setActiveBlock(b.id)}
              data-testid={`secondary-block-${b.id}`}
              className={`rounded-2xl border p-3 text-left transition-all cursor-pointer ${
                active
                  ? "border-[#174f50] bg-[#174f50] text-white shadow-sm"
                  : "border-[#d3e2da] bg-white text-[#183f3e] hover:border-[#7fb09b]"
              }`}
            >
              <div className="flex items-center justify-between">
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    active ? "bg-white/15 text-[#d6e69a]" : "bg-[#edf5f0] text-[#175553]"
                  }`}
                >
                  {countFor(b.id)}
                </span>
              </div>
              <p className="mt-2 text-xs font-bold">{b.label}</p>
              <p className={`text-[11px] ${active ? "text-[#cde2d8]" : "text-[#58726d]"}`}>
                {b.short}
              </p>
            </button>
          );
        })}
      </div>

      {savedBanner && (
        <div className="flex items-center gap-2 rounded-xl border border-[#96cfaf] bg-[#e9f7ef] px-4 py-3 text-sm font-semibold text-[#154d38]">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          {savedBanner}
        </div>
      )}

      {/* BLOCK 1: ORGANIZATION */}
      {activeBlock === "organization" && (
        <div className="rounded-2xl border border-[#d2e2d9] bg-white p-5 sm:p-6">
          <h3 className="text-lg font-bold text-[#153e3d]">
            Bloque 1 · Organización y planificación
          </h3>
          <p className="mt-1 text-sm text-[#526c68]">
            Convierte una entrega grande en un primer paso concreto que puedas empezar hoy en menos de 15 minutos.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-[#335854]">Asignatura</label>
              <input
                value={orgSubject}
                onChange={(e) => setOrgSubject(e.target.value)}
                placeholder="Ej. Biología, Historia, Lengua…"
                className="mt-1 w-full rounded-xl border border-[#cadcd2] px-3.5 py-2.5 text-sm focus:border-[#174f50] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#335854]">Objetivo de esta sesión</label>
              <input
                value={orgGoal}
                onChange={(e) => setOrgGoal(e.target.value)}
                placeholder="Ej. Hacer el esquema del tema 4"
                className="mt-1 w-full rounded-xl border border-[#cadcd2] px-3.5 py-2.5 text-sm focus:border-[#174f50] focus:outline-none"
              />
            </div>
          </div>
          <div className="mt-4">
            <label className="text-xs font-semibold text-[#335854]">
              Primer paso pequeño (sin buscar la perfección)
            </label>
            <input
              value={orgFirstStep}
              onChange={(e) => setOrgFirstStep(e.target.value)}
              placeholder="Ej. Leer las 2 primeras páginas y subrayar solo 5 palabras clave"
              className="mt-1 w-full rounded-xl border border-[#cadcd2] px-3.5 py-2.5 text-sm focus:border-[#174f50] focus:outline-none"
            />
          </div>
          <button
            type="button"
            disabled={saving || !orgSubject.trim() || !orgGoal.trim()}
            onClick={async () => {
              await onSaveSession({
                blockType: "organization",
                title: `${orgSubject.trim()}: ${orgGoal.trim()}`,
                responsesJson: { subject: orgSubject, goal: orgGoal, firstStep: orgFirstStep },
              });
              setOrgSubject("");
              setOrgGoal("");
              setOrgFirstStep("");
              notifySaved("Plan de organización guardado en tu historial.");
            }}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#174f50] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#113d3f] disabled:opacity-45 cursor-pointer"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Guardar planificación
          </button>
        </div>
      )}

      {/* BLOCK 2: SYNTHESIS */}
      {activeBlock === "synthesis" && (
        <div className="rounded-2xl border border-[#d2e2d9] bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-bold text-[#153e3d]">
              Bloque 2 · Síntesis y estructuración
            </h3>
            <span className="rounded-full bg-[#e8f4ee] px-3 py-1 text-xs font-bold text-[#175553]">
              {SYNTHESIS_ITEMS[synthIdx].level}
            </span>
          </div>
          <blockquote className="mt-4 rounded-xl border border-[#d7e5dd] bg-[#f8fbf8] p-4 text-sm leading-relaxed text-[#1b4140]">
            {SYNTHESIS_ITEMS[synthIdx].text}
          </blockquote>
          <p className="mt-4 text-sm font-bold text-[#153e3d]">
            {SYNTHESIS_ITEMS[synthIdx].question}
          </p>
          <div className="mt-3 space-y-2">
            {SYNTHESIS_ITEMS[synthIdx].options.map((opt, i) => {
              const selected = synthChoice === i;
              const isRight = synthChecked && i === SYNTHESIS_ITEMS[synthIdx].correct;
              const isWrong = synthChecked && selected && i !== SYNTHESIS_ITEMS[synthIdx].correct;
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={synthChecked}
                  onClick={() => setSynthChoice(i)}
                  className={`block w-full rounded-xl border px-4 py-3 text-left text-sm transition-all cursor-pointer ${
                    isRight
                      ? "border-[#1d7a59] bg-[#e7f7ef] font-semibold text-[#124835]"
                      : isWrong
                      ? "border-[#d1822b] bg-[#fff5e8] text-[#7a450b]"
                      : selected
                      ? "border-[#174f50] bg-[#edf6f1] font-semibold text-[#143d3e]"
                      : "border-[#d0e0d7] bg-white text-[#244846] hover:bg-[#f5faf7]"
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
          {synthChecked && (
            <p className="mt-3 rounded-xl bg-[#f1f8f4] p-3 text-xs leading-relaxed text-[#25514b]">
              {SYNTHESIS_ITEMS[synthIdx].explanation}
            </p>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            {!synthChecked ? (
              <button
                type="button"
                disabled={synthChoice === null}
                onClick={() => setSynthChecked(true)}
                className="rounded-full bg-[#174f50] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#103d3f] disabled:opacity-45 cursor-pointer"
              >
                Comprobar
              </button>
            ) : (
              <button
                type="button"
                disabled={saving}
                onClick={async () => {
                  const item = SYNTHESIS_ITEMS[synthIdx];
                  await onSaveSession({
                    blockType: "synthesis",
                    title: item.level,
                    responsesJson: {
                      level: item.level,
                      correct: synthChoice === item.correct,
                    },
                  });
                  setSynthChecked(false);
                  setSynthChoice(null);
                  setSynthIdx((prev) => (prev + 1) % SYNTHESIS_ITEMS.length);
                  notifySaved("Ejercicio de síntesis registrado.");
                }}
                className="rounded-full bg-[#174f50] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#103d3f] cursor-pointer"
              >
                Guardar y pasar al siguiente
              </button>
            )}
          </div>
        </div>
      )}

      {/* BLOCK 3: REVIEW CHECKLIST */}
      {activeBlock === "review_checklist" && (
        <div className="rounded-2xl border border-[#d2e2d9] bg-white p-5 sm:p-6">
          <h3 className="text-lg font-bold text-[#153e3d]">
            Bloque 3 · Revisión y autocontrol antes de entregar
          </h3>
          <p className="mt-1 text-sm text-[#526c68]">
            Comprueba cada punto antes de dar por cerrada una actividad o examen.
          </p>
          <input
            value={checkWorkTitle}
            onChange={(e) => setCheckWorkTitle(e.target.value)}
            placeholder="Nombre del trabajo o actividad (ej. Redacción de Inglés)"
            className="mt-4 w-full rounded-xl border border-[#cadcd2] px-3.5 py-2.5 text-sm focus:border-[#174f50] focus:outline-none"
          />
          <div className="mt-4 space-y-2">
            {CHECKLIST_ITEMS.map((label, idx) => (
              <label
                key={label}
                className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#dce8e1] bg-[#f9fcf9] px-4 py-3 text-sm text-[#1a403f]"
              >
                <input
                  type="checkbox"
                  checked={checkedMap[idx]}
                  onChange={() =>
                    setCheckedMap((prev) => prev.map((v, i) => (i === idx ? !v : v)))
                  }
                  className="h-4 w-4 accent-[#174f50]"
                />
                <span className={checkedMap[idx] ? "line-through text-[#63807a]" : ""}>{label}</span>
              </label>
            ))}
          </div>
          <button
            type="button"
            disabled={saving || !checkWorkTitle.trim()}
            onClick={async () => {
              const completedCount = checkedMap.filter(Boolean).length;
              await onSaveSession({
                blockType: "review_checklist",
                title: checkWorkTitle.trim(),
                responsesJson: {
                  completedCount,
                  totalItems: CHECKLIST_ITEMS.length,
                },
              });
              setCheckWorkTitle("");
              setCheckedMap(CHECKLIST_ITEMS.map(() => false));
              notifySaved(`Checklist guardado (${completedCount}/${CHECKLIST_ITEMS.length} comprobaciones).`);
            }}
            className="mt-5 rounded-full bg-[#174f50] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#103d3f] disabled:opacity-45 cursor-pointer"
          >
            Guardar comprobación
          </button>
        </div>
      )}

      {/* BLOCK 4: TIME MANAGEMENT */}
      {activeBlock === "time_management" && (
        <div className="rounded-2xl border border-[#d2e2d9] bg-white p-5 sm:p-6">
          <h3 className="text-lg font-bold text-[#153e3d]">Bloque 4 · Gestión del tiempo</h3>
          <p className="mt-1 text-sm text-[#526c68]">
            Comparar cuánto crees que tardarás con el tiempo real entrena tu brújula temporal sin estrés.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-3">
              <label className="text-xs font-semibold text-[#335854]">Actividad realizada</label>
              <input
                value={timeTask}
                onChange={(e) => setTimeTask(e.target.value)}
                placeholder="Ej. Ejercicios de ecuaciones"
                className="mt-1 w-full rounded-xl border border-[#cadcd2] px-3.5 py-2.5 text-sm focus:border-[#174f50] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#335854]">Tiempo estimado (min)</label>
              <input
                type="number"
                min={5}
                max={300}
                value={timeEstimated}
                onChange={(e) => setTimeEstimated(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#cadcd2] px-3.5 py-2.5 text-sm focus:border-[#174f50] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#335854]">Tiempo real (min)</label>
              <input
                type="number"
                min={5}
                max={300}
                value={timeActual}
                onChange={(e) => setTimeActual(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#cadcd2] px-3.5 py-2.5 text-sm focus:border-[#174f50] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#335854]">¿Qué te alargó o ayudó?</label>
              <input
                value={timeDistraction}
                onChange={(e) => setTimeDistraction(e.target.value)}
                placeholder="Ej. Detenerme demasiado en el título"
                className="mt-1 w-full rounded-xl border border-[#cadcd2] px-3.5 py-2.5 text-sm focus:border-[#174f50] focus:outline-none"
              />
            </div>
          </div>
          <button
            type="button"
            disabled={saving || !timeTask.trim()}
            onClick={async () => {
              await onSaveSession({
                blockType: "time_management",
                title: timeTask.trim(),
                responsesJson: {
                  estimatedMinutes: Number(timeEstimated) || 0,
                  actualMinutes: Number(timeActual) || 0,
                  note: timeDistraction,
                },
              });
              setTimeTask("");
              setTimeDistraction("");
              notifySaved("Registro de gestión del tiempo guardado.");
            }}
            className="mt-5 rounded-full bg-[#174f50] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#103d3f] disabled:opacity-45 cursor-pointer"
          >
            Guardar registro de tiempo
          </button>
        </div>
      )}

      {/* BLOCK 5: SELF-KNOWLEDGE (PRIVATE TO STUDENT) */}
      {activeBlock === "self_knowledge" && (
        <div className="rounded-2xl border border-[#d2e2d9] bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-bold text-[#153e3d]">
              Bloque 5 · Autoconocimiento del aprendizaje
            </h3>
            <span className="rounded-full bg-[#eef3fb] px-3 py-1 text-[11px] font-semibold text-[#284375]">
              Espacio privado del estudiante
            </span>
          </div>
          <p className="mt-1 text-sm text-[#526c68]">
            Aquí no hay etiquetas como «lento» o «despistado»: solo observar qué te funciona mejor a ti. Tus respuestas personales de este bloque no se muestran a tu familia.
          </p>
          <div className="mt-4 space-y-3">
            <div>
              <label className="text-xs font-semibold text-[#335854]">
                ¿Qué actividades o asignaturas te resultan más fáciles de entender?
              </label>
              <input
                value={skEasy}
                onChange={(e) => setSkEasy(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#cadcd2] px-3.5 py-2.5 text-sm focus:border-[#174f50] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#335854]">
                ¿En qué momentos notas que pierdes la concentración o te bloqueas?
              </label>
              <input
                value={skHard}
                onChange={(e) => setSkHard(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#cadcd2] px-3.5 py-2.5 text-sm focus:border-[#174f50] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#335854]">
                ¿Qué método o condición te ayuda a terminar una tarea?
              </label>
              <input
                value={skHelps}
                onChange={(e) => setSkHelps(e.target.value)}
                placeholder="Ej. Explicarlo en voz alta, usar temporizador de 15 min, estudiar sin móvil…"
                className="mt-1 w-full rounded-xl border border-[#cadcd2] px-3.5 py-2.5 text-sm focus:border-[#174f50] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#335854]">
                ¿Qué estrategia concreta quieres probar esta semana?
              </label>
              <input
                value={skStrategy}
                onChange={(e) => setSkStrategy(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#cadcd2] px-3.5 py-2.5 text-sm focus:border-[#174f50] focus:outline-none"
              />
            </div>
          </div>
          <button
            type="button"
            disabled={saving || (!skEasy.trim() && !skHelps.trim() && !skStrategy.trim())}
            onClick={async () => {
              await onSaveSession({
                blockType: "self_knowledge",
                title: skStrategy.trim() || "Reflexión personal de aprendizaje",
                responsesJson: {
                  easy: skEasy,
                  hard: skHard,
                  helps: skHelps,
                  strategyToTry: skStrategy,
                },
              });
              setSkEasy("");
              setSkHard("");
              setSkHelps("");
              setSkStrategy("");
              notifySaved("Reflexión privada guardada.");
            }}
            className="mt-5 rounded-full bg-[#174f50] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#103d3f] disabled:opacity-45 cursor-pointer"
          >
            Guardar reflexión privada
          </button>
        </div>
      )}
    </div>
  );
}
