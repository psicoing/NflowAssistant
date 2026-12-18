import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Download,
  GraduationCap,
  HeartHandshake,
  Lock,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  Wand2,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { SEOHead } from "@/components/SEOHead";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { saveCheckoutReturn } from "@/lib/checkout-navigation";
import { SecondaryExercises } from "./SecondaryExercises";

type StudentTab = "space" | "week" | "exercises" | "evolution" | "family" | "reports";
type FamilyTab = "summary" | "weekly" | "evolution" | "links";

type ObservationScale =
  | "bien"
  | "necesita_ayuda"
  | "presenta_dificultades"
  | "no_observado";

interface LocalTask {
  id: number;
  subject: string;
  title: string;
  taskType: "task" | "exam";
  dueDate: string | null;
  estimatedMinutes: number;
  priority: "low" | "medium" | "high";
  status: "pending" | "in_progress" | "done";
  stepsJson: Array<{ text: string; done: boolean }>;
}

interface LocalSession {
  id: number;
  blockType: string;
  title: string;
  responsesJson: Record<string, unknown>;
  completedAt: string;
}

interface LocalObservation {
  id: number;
  weekStartDate: string;
  variablesJson: Record<string, ObservationScale>;
  notes: string;
  createdAt: string;
}

const LOCAL_STORAGE_KEY = "nuxa_secondary_free_v1";

const WEEKLY_VARIABLES: Array<{ key: string; label: string }> = [
  { key: "organizacion_tareas", label: "1. Organización de tareas y materiales" },
  { key: "finalizacion_actividades", label: "2. Finalización de actividades" },
  { key: "entrega_trabajos", label: "3. Entrega de trabajos" },
  { key: "preparacion_examenes", label: "4. Preparación de exámenes" },
  { key: "atencion_concentracion", label: "5. Atención y concentración" },
  { key: "gestion_tiempo", label: "6. Gestión del tiempo" },
  { key: "expresion_escrita", label: "7. Expresión escrita" },
  { key: "necesidad_recordatorios", label: "8. Necesidad de recordatorios" },
  { key: "frustracion_tareas", label: "9. Frustración ante las tareas" },
  { key: "estado_emocional", label: "10. Estado emocional general" },
];

const SCALE_OPTIONS: Array<{ value: ObservationScale; label: string }> = [
  { value: "bien", label: "Bien" },
  { value: "necesita_ayuda", label: "Necesita ayuda" },
  { value: "presenta_dificultades", label: "Presenta dificultades" },
  { value: "no_observado", label: "No observado" },
];

function getCurrentMondayIso(): string {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(now.setDate(diff));
  return monday.toISOString().slice(0, 10);
}

function buildLocalSteps(title: string, subject: string, taskType: string): Array<{ text: string; done: boolean }> {
  if (taskType === "exam") {
    return [
      { text: `Revisar el temario exacto del examen de ${subject} (${title})`, done: false },
      { text: "Leer los apuntes y subrayar solo las ideas principales", done: false },
      { text: "Hacer un esquema breve de una página con conceptos clave", done: false },
      { text: "Explicar el tema en voz alta con tus propias palabras", done: false },
      { text: "Practicar 2–3 preguntas tipo examen controlando el tiempo", done: false },
      { text: "Repasar errores y dudas concretas el día anterior", done: false },
    ];
  }
  return [
    { text: `Leer el enunciado completo de «${title}» (${subject}) y subrayar qué piden exactamente`, done: false },
    { text: "Reunir apuntes, libro o materiales necesarios antes de empezar", done: false },
    { text: "Hacer un guion o esquema breve con los puntos principales", done: false },
    { text: "Redactar o resolver la primera versión por bloques de 15–20 minutos", done: false },
    { text: "Comprobar con la lista de revisión si falta alguna pregunta o página", done: false },
    { text: "Guardar y entregar dentro del plazo", done: false },
  ];
}

function loadLocalData(): {
  tasks: LocalTask[];
  sessions: LocalSession[];
  observations: LocalObservation[];
} {
  if (typeof window === "undefined") return { tasks: [], sessions: [], observations: [] };
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return { tasks: [], sessions: [], observations: [] };
    const parsed = JSON.parse(raw);
    return {
      tasks: Array.isArray(parsed?.tasks) ? parsed.tasks : [],
      sessions: Array.isArray(parsed?.sessions) ? parsed.sessions : [],
      observations: Array.isArray(parsed?.observations) ? parsed.observations : [],
    };
  } catch {
    return { tasks: [], sessions: [], observations: [] };
  }
}

export default function SecondaryPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Free-resource workspace mode (student vs family) — instant access without login!
  const [freeRole, setFreeRole] = useState<"student" | "guardian">("student");
  const [localTasks, setLocalTasks] = useState<LocalTask[]>(() => loadLocalData().tasks);
  const [localSessions, setLocalSessions] = useState<LocalSession[]>(() => loadLocalData().sessions);
  const [localObservations, setLocalObservations] = useState<LocalObservation[]>(
    () => loadLocalData().observations,
  );

  // Persist local free-resource state automatically
  useEffect(() => {
    try {
      window.localStorage.setItem(
        LOCAL_STORAGE_KEY,
        JSON.stringify({
          tasks: localTasks,
          sessions: localSessions,
          observations: localObservations,
        }),
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [localTasks, localSessions, localObservations]);

  // Navigation tabs
  const [studentTab, setStudentTab] = useState<StudentTab>("space");
  const [familyTab, setFamilyTab] = useState<FamilyTab>("summary");
  const [selectedStudentId, setSelectedStudentId] = useState<number | undefined>(undefined);

  // Task creation form
  const [subject, setSubject] = useState("");
  const [taskTitle, setTaskTitle] = useState("");
  const [taskType, setTaskType] = useState<"task" | "exam">("task");
  const [dueDate, setDueDate] = useState("");
  const [estimatedMinutes, setEstimatedMinutes] = useState(30);
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");

  // Family link form (for signed-in cloud mode)
  const [inviteInput, setInviteInput] = useState("");
  const [guardianConsent, setGuardianConsent] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Guardian weekly observation form
  const [weekStartDate, setWeekStartDate] = useState(getCurrentMondayIso);
  const [obsValues, setObsValues] = useState<Record<string, ObservationScale>>(() =>
    Object.fromEntries(WEEKLY_VARIABLES.map((v) => [v.key, "no_observado"])),
  );
  const [obsNotes, setObsNotes] = useState("");

  const showNotice = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => setStatusMessage(null), 4000);
  };

  // Optional cloud sync when the user IS signed in and already has a secondary profile
  const meQuery = useQuery<any>({
    queryKey: ["/api/secondary/me"],
    enabled: Boolean(user),
    retry: false,
  });

  const cloudProfile = meQuery.data?.profile ?? null;
  const isCloudMode = Boolean(user && cloudProfile);
  const activeRole: "student" | "guardian" = isCloudMode ? cloudProfile.profileRole : freeRole;

  const linkedStudents: Array<{
    id: number;
    displayName: string;
    gradeLevel: string | null;
    relationshipId: number;
  }> = meQuery.data?.linkedStudents ?? [];
  const relationships: any[] = meQuery.data?.relationships ?? [];

  const activeStudentId =
    isCloudMode && activeRole === "guardian"
      ? selectedStudentId ?? linkedStudents[0]?.id
      : cloudProfile?.id;

  const studentQueryParam =
    isCloudMode && activeRole === "guardian" && activeStudentId
      ? `?studentProfileId=${activeStudentId}`
      : "";

  const tasksQuery = useQuery<any>({
    queryKey: [`/api/secondary/tasks${studentQueryParam}`],
    enabled: Boolean(isCloudMode && activeStudentId),
  });

  const exercisesQuery = useQuery<any>({
    queryKey: [`/api/secondary/exercises${studentQueryParam}`],
    enabled: Boolean(isCloudMode && activeStudentId),
  });

  const observationsQuery = useQuery<any>({
    queryKey: [`/api/secondary/observations${studentQueryParam}`],
    enabled: Boolean(isCloudMode && activeStudentId),
  });

  const evolutionQuery = useQuery<any>({
    queryKey: [`/api/secondary/evolution${studentQueryParam}`],
    enabled: Boolean(isCloudMode && activeStudentId),
  });

  const refreshCloud = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/secondary/me"] });
    queryClient.invalidateQueries({ queryKey: [`/api/secondary/tasks${studentQueryParam}`] });
    queryClient.invalidateQueries({ queryKey: [`/api/secondary/exercises${studentQueryParam}`] });
    queryClient.invalidateQueries({ queryKey: [`/api/secondary/observations${studentQueryParam}`] });
    queryClient.invalidateQueries({ queryKey: [`/api/secondary/evolution${studentQueryParam}`] });
  };

  // Cloud mutations (used when signed-in cloud profile exists)
  const createTaskMutation = useMutation({
    mutationFn: async () => {
      if (!isCloudMode) {
        const newTask: LocalTask = {
          id: Date.now(),
          subject: subject.trim(),
          title: taskTitle.trim(),
          taskType,
          dueDate: dueDate || null,
          estimatedMinutes,
          priority,
          status: "pending",
          stepsJson: [],
        };
        setLocalTasks((prev) => [newTask, ...prev]);
        return { task: newTask };
      }
      const res = await apiRequest("POST", "/api/secondary/tasks", {
        subject,
        title: taskTitle,
        taskType,
        dueDate: dueDate || null,
        estimatedMinutes,
        priority,
      });
      return res.json();
    },
    onSuccess: () => {
      setSubject("");
      setTaskTitle("");
      setDueDate("");
      if (isCloudMode) refreshCloud();
      showNotice("Tarea añadida a tu planificador semanal.");
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: async ({ id, body }: { id: number; body: Record<string, unknown> }) => {
      if (!isCloudMode) {
        setLocalTasks((prev) =>
          prev.map((t) => (t.id === id ? { ...t, ...(body as Partial<LocalTask>) } : t)),
        );
        return { ok: true };
      }
      const res = await apiRequest("PATCH", `/api/secondary/tasks/${id}`, body);
      return res.json();
    },
    onSuccess: () => {
      if (isCloudMode) refreshCloud();
    },
  });

  const breakdownTaskMutation = useMutation({
    mutationFn: async (task: LocalTask) => {
      if (!isCloudMode) {
        const steps = buildLocalSteps(task.title, task.subject, task.taskType);
        setLocalTasks((prev) =>
          prev.map((t) => (t.id === task.id ? { ...t, stepsJson: steps } : t)),
        );
        return { ok: true };
      }
      const res = await apiRequest("POST", `/api/secondary/tasks/${task.id}/breakdown`, {});
      return res.json();
    },
    onSuccess: () => {
      if (isCloudMode) refreshCloud();
      showNotice("Tarea dividida en pasos pequeños.");
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: async (id: number) => {
      if (!isCloudMode) {
        setLocalTasks((prev) => prev.filter((t) => t.id !== id));
        return;
      }
      await apiRequest("DELETE", `/api/secondary/tasks/${id}`);
    },
    onSuccess: () => {
      if (isCloudMode) refreshCloud();
    },
  });

  const saveExerciseMutation = useMutation({
    mutationFn: async (payload: {
      blockType: string;
      title: string;
      responsesJson: Record<string, unknown>;
    }) => {
      if (!isCloudMode) {
        const item: LocalSession = {
          id: Date.now(),
          blockType: payload.blockType,
          title: payload.title,
          responsesJson: payload.responsesJson,
          completedAt: new Date().toISOString(),
        };
        setLocalSessions((prev) => [item, ...prev]);
        return { session: item };
      }
      const res = await apiRequest("POST", "/api/secondary/exercises", payload);
      return res.json();
    },
    onSuccess: () => {
      if (isCloudMode) refreshCloud();
    },
  });

  const saveObservationMutation = useMutation({
    mutationFn: async () => {
      if (!isCloudMode) {
        const item: LocalObservation = {
          id: Date.now(),
          weekStartDate,
          variablesJson: { ...obsValues },
          notes: obsNotes,
          createdAt: new Date().toISOString(),
        };
        setLocalObservations((prev) => [item, ...prev]);
        return { observation: item };
      }
      const res = await apiRequest("POST", "/api/secondary/observations", {
        studentProfileId: activeStudentId,
        weekStartDate,
        variablesJson: obsValues,
        notes: obsNotes,
      });
      return res.json();
    },
    onSuccess: () => {
      setObsNotes("");
      if (isCloudMode) refreshCloud();
      showNotice("Observación semanal guardada.");
    },
  });

  const createInviteMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/secondary/family/invite", {});
      return res.json();
    },
    onSuccess: () => {
      refreshCloud();
      showNotice("Código familiar generado.");
    },
  });

  const linkFamilyMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/secondary/family/link", {
        inviteCode: inviteInput.trim(),
        legalConsentAccepted: true,
      });
      return res.json();
    },
    onSuccess: () => {
      setInviteInput("");
      setGuardianConsent(false);
      refreshCloud();
      showNotice("Vínculo familiar activado correctamente.");
    },
  });

  const revokeLinkMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("POST", `/api/secondary/family/${id}/revoke`, {});
      return res.json();
    },
    onSuccess: () => {
      refreshCloud();
      showNotice("Vínculo familiar revocado.");
    },
  });

  // Unified data source (cloud when signed-in profile exists, local free resource otherwise)
  const tasks: LocalTask[] = isCloudMode ? tasksQuery.data?.tasks ?? [] : localTasks;
  const sessions: LocalSession[] = isCloudMode ? exercisesQuery.data?.sessions ?? [] : localSessions;
  const observations: LocalObservation[] = isCloudMode
    ? observationsQuery.data?.observations ?? []
    : localObservations;

  const computedLocalEvolution = useMemo(() => {
    const scoreMap: Record<ObservationScale, number | null> = {
      bien: 3,
      necesita_ayuda: 2,
      presenta_dificultades: 1,
      no_observado: null,
    };
    const exercisesByBlock: Record<string, number> = {
      organization: 0,
      synthesis: 0,
      review_checklist: 0,
      time_management: 0,
      self_knowledge: 0,
    };
    for (const s of localSessions) {
      exercisesByBlock[s.blockType] = (exercisesByBlock[s.blockType] ?? 0) + 1;
    }
    const weeklyTrend = [...localObservations]
      .sort((a, b) => a.weekStartDate.localeCompare(b.weekStartDate))
      .map((obs) => {
        const vals = Object.values(obs.variablesJson || {})
          .map((v) => scoreMap[v])
          .filter((n): n is number => n !== null);
        const avg = vals.length > 0 ? Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2)) : 0;
        return { week: obs.weekStartDate, averageScore: avg };
      });
    return {
      hasEnoughData: localObservations.length >= 2 || localSessions.length >= 3,
      tasksSummary: {
        total: localTasks.length,
        done: localTasks.filter((t) => t.status === "done").length,
        inProgress: localTasks.filter((t) => t.status === "in_progress").length,
        pending: localTasks.filter((t) => t.status === "pending").length,
      },
      exercisesByBlock,
      weeklyTrend,
    };
  }, [localTasks, localSessions, localObservations]);

  const evolution = isCloudMode ? evolutionQuery.data : computedLocalEvolution;

  const exerciseChartData = useMemo(() => {
    const map = evolution?.exercisesByBlock ?? {};
    return [
      { name: "Org.", count: map.organization ?? 0 },
      { name: "Síntesis", count: map.synthesis ?? 0 },
      { name: "Revisión", count: map.review_checklist ?? 0 },
      { name: "Tiempo", count: map.time_management ?? 0 },
      { name: "Autocon.", count: map.self_knowledge ?? 0 },
    ];
  }, [evolution]);

  const handleExportJson = async () => {
    let data: unknown;
    if (isCloudMode) {
      const res = await fetch("/api/secondary/export", { credentials: "include" });
      if (!res.ok) return;
      data = await res.json();
    } else {
      data = {
        exportedAt: new Date().toISOString(),
        mode: "recurso_gratuito_local",
        notice: "Exportación RGPD de datos de NUXA SECONDARY (finalidad educativa no diagnóstica).",
        tasks: localTasks,
        exercises: localSessions,
        observations: localObservations,
      };
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nuxa-secondary-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClearAllData = async () => {
    if (!window.confirm("¿Seguro que quieres borrar todos los registros de NUXA SECONDARY?")) return;
    if (isCloudMode) {
      await apiRequest("DELETE", "/api/secondary/profile");
      queryClient.invalidateQueries({ queryKey: ["/api/secondary/me"] });
    } else {
      setLocalTasks([]);
      setLocalSessions([]);
      setLocalObservations([]);
      window.localStorage.removeItem(LOCAL_STORAGE_KEY);
    }
    showNotice("Todos tus datos de NUXA SECONDARY han sido eliminados.");
  };

  return (
    <div className="min-h-screen bg-[#f5f8f5] text-[#153b3a]">
      <SEOHead
        title="NUXA SECONDARY · Recurso gratuito para adolescentes (12–16 años · ESO) y familias"
        description="Recurso educativo gratuito y sin registro para estudiantes de ESO y familias: planificador semanal, 5 bloques de estudio, seguimiento familiar y evolución no diagnóstica."
        canonicalUrl="https://nuxa.life/secondary"
      />
      <Header />

      <main className="mx-auto max-w-6xl px-4 pb-16 pt-24 sm:px-6 sm:pt-28">
        {/* Top bar: Back to Free Resources + Free badges */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/recursos"
            className="inline-flex items-center gap-2 rounded-full border border-[#c8dcd2] bg-white px-4 py-2 text-sm font-semibold text-[#1b4a48] transition-colors hover:bg-[#edf5ef]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Volver a Recursos Gratuitos
          </Link>
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8f4ee] px-3 py-1 text-[#174f50]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Gratuito · Sin registro
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fef6e4] px-3 py-1 text-[#7a5411]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {isCloudMode ? "Sincronizado en tu cuenta" : "Guardado solo en este dispositivo"}
            </span>
          </div>
        </div>

        {/* Hero Banner + Profile Switcher (Student / Family) */}
        <section className="rounded-[1.75rem] border border-[#234d4c] bg-[#143737] p-6 text-[#eef5ef] shadow-md sm:p-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#9ec8b2]/35 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#d6e69a]">
              <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
              NUXA SECONDARY · RECURSO GRATUITO ESO (12–16 años)
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-4xl">
              Comprender cómo aprendes para sacar todo tu potencial
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#cfe2d8] sm:text-base">
              Organización semanal, síntesis, gestión del tiempo y seguimiento familiar en un espacio gratuito para adolescentes y familias. Herramienta educativa y orientativa, nunca diagnóstica.
            </p>
          </div>

          {/* Instant profile switcher in free mode */}
          {!isCloudMode && (
            <div className="mt-6 grid max-w-xl grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setFreeRole("student")}
                data-testid="switch-secondary-student"
                className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                  activeRole === "student"
                    ? "border-[#d6e69a] bg-[#d6e69a] text-[#133636] shadow-sm"
                    : "border-white/20 bg-white/10 text-white hover:bg-white/15"
                }`}
              >
                <GraduationCap className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>
                  <span className="block text-sm font-bold">NUXA STUDENT</span>
                  <span
                    className={`block text-xs ${
                      activeRole === "student" ? "text-[#254c49]" : "text-[#cfe2d8]"
                    }`}
                  >
                    Espacio del adolescente (12–16 años)
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => setFreeRole("guardian")}
                data-testid="switch-secondary-family"
                className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                  activeRole === "guardian"
                    ? "border-[#f3d19c] bg-[#f6dfb7] text-[#3f2908] shadow-sm"
                    : "border-white/20 bg-white/10 text-white hover:bg-white/15"
                }`}
              >
                <HeartHandshake className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>
                  <span className="block text-sm font-bold">NUXA FAMILY</span>
                  <span
                    className={`block text-xs ${
                      activeRole === "guardian" ? "text-[#5f4011]" : "text-[#cfe2d8]"
                    }`}
                  >
                    Seguimiento semanal para padres y tutores
                  </span>
                </span>
              </button>
            </div>
          )}
        </section>

        {statusMessage && (
          <div className="mt-5 flex items-center gap-2 rounded-xl border border-[#95cea9] bg-[#e9f7ef] px-4 py-3 text-sm font-semibold text-[#154d38]">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            {statusMessage}
          </div>
        )}

        {/* ==================== STUDENT WORKSPACE (NUXA STUDENT) ==================== */}
        {activeRole === "student" && (
          <div className="mt-6 space-y-6">
            <nav
              aria-label="Menú NUXA STUDENT"
              className="flex flex-wrap gap-2 rounded-2xl border border-[#d2e2d9] bg-white p-2"
            >
              {(
                [
                  { id: "space", label: "Mi espacio", icon: Sparkles },
                  { id: "week", label: "Mi semana", icon: CalendarDays },
                  { id: "exercises", label: "Mis ejercicios", icon: ClipboardList },
                  { id: "evolution", label: "Mi evolución", icon: BarChart3 },
                  { id: "family", label: "Mi familia", icon: Users },
                  { id: "reports", label: "Informes", icon: Lock },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setStudentTab(id)}
                  data-testid={`student-tab-${id}`}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                    studentTab === id
                      ? "bg-[#174f50] text-white"
                      : "text-[#355a56] hover:bg-[#eef5f0]"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {label}
                </button>
              ))}
            </nav>

            {/* MI ESPACIO */}
            {studentTab === "space" && (
              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-2xl border border-[#d2e2d9] bg-white p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#55746e]">
                    Tareas activas
                  </p>
                  <p className="mt-2 text-3xl font-bold text-[#143d3c]">
                    {tasks.filter((t) => t.status !== "done").length}
                  </p>
                  <p className="mt-1 text-xs text-[#54716c]">
                    {tasks.filter((t) => t.status === "done").length} completadas
                  </p>
                  <button
                    type="button"
                    onClick={() => setStudentTab("week")}
                    className="mt-4 text-xs font-bold text-[#174f50] hover:underline cursor-pointer"
                  >
                    Abrir mi planificador semanal →
                  </button>
                </div>

                <div className="rounded-2xl border border-[#d2e2d9] bg-white p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#55746e]">
                    Ejercicios completados
                  </p>
                  <p className="mt-2 text-3xl font-bold text-[#143d3c]">{sessions.length}</p>
                  <p className="mt-1 text-xs text-[#54716c]">
                    Organización, síntesis, revisión, tiempo y autoconocimiento
                  </p>
                  <button
                    type="button"
                    onClick={() => setStudentTab("exercises")}
                    className="mt-4 text-xs font-bold text-[#174f50] hover:underline cursor-pointer"
                  >
                    Practicar un bloque →
                  </button>
                </div>

                <div className="rounded-2xl border border-[#d2e2d9] bg-white p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#55746e]">
                    Enfoque NUXA SECONDARY
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#385b57]">
                    Que una nota puntual no defina tu capacidad. Divide las tareas grandes en pasos cortos y prueba qué estrategias te funcionan mejor.
                  </p>
                </div>
              </div>
            )}

            {/* MI SEMANA */}
            {studentTab === "week" && (
              <div className="space-y-6">
                <div className="rounded-2xl border border-[#d2e2d9] bg-white p-5 sm:p-6">
                  <h2 className="text-lg font-bold">Añadir tarea o examen a mi semana</h2>
                  <div className="mt-4 grid gap-3 sm:grid-cols-6">
                    <input
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Asignatura"
                      className="sm:col-span-2 rounded-xl border border-[#cadcd2] px-3.5 py-2.5 text-sm"
                    />
                    <input
                      value={taskTitle}
                      onChange={(e) => setTaskTitle(e.target.value)}
                      placeholder="Trabajo pendiente o tema del examen"
                      className="sm:col-span-4 rounded-xl border border-[#cadcd2] px-3.5 py-2.5 text-sm"
                    />
                    <select
                      value={taskType}
                      onChange={(e) => setTaskType(e.target.value as any)}
                      className="sm:col-span-2 rounded-xl border border-[#cadcd2] bg-white px-3 py-2.5 text-sm"
                    >
                      <option value="task">Trabajo / tarea</option>
                      <option value="exam">Examen</option>
                    </select>
                    <input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="sm:col-span-2 rounded-xl border border-[#cadcd2] px-3 py-2.5 text-sm"
                    />
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value as any)}
                      className="rounded-xl border border-[#cadcd2] bg-white px-3 py-2.5 text-sm"
                    >
                      <option value="low">Prioridad baja</option>
                      <option value="medium">Prioridad media</option>
                      <option value="high">Prioridad alta</option>
                    </select>
                    <input
                      type="number"
                      min={5}
                      max={300}
                      value={estimatedMinutes}
                      onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
                      placeholder="Min"
                      className="rounded-xl border border-[#cadcd2] px-3 py-2.5 text-sm"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={!subject.trim() || !taskTitle.trim() || createTaskMutation.isPending}
                    onClick={() => createTaskMutation.mutate()}
                    data-testid="button-add-secondary-task"
                    className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#174f50] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#103d3f] disabled:opacity-45 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Añadir a mi semana
                  </button>
                </div>

                <div className="space-y-3">
                  {tasks.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[#c7dbd1] bg-white p-8 text-center text-sm text-[#58746f]">
                      Aún no tienes tareas registradas esta semana. Añade una entrega o examen arriba y pulsa «Dividir en pasos».
                    </div>
                  ) : (
                    tasks.map((task) => {
                      const steps = Array.isArray(task.stepsJson) ? task.stepsJson : [];
                      return (
                        <article
                          key={task.id}
                          className="rounded-2xl border border-[#d2e2d9] bg-white p-5"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <div className="flex flex-wrap items-center gap-2 text-xs">
                                <span className="rounded-full bg-[#e8f4ee] px-2.5 py-0.5 font-bold text-[#175553]">
                                  {task.subject}
                                </span>
                                <span className="rounded-full bg-[#f3f6f4] px-2.5 py-0.5 font-semibold text-[#4e6a65]">
                                  {task.taskType === "exam" ? "Examen" : "Tarea"} · {task.estimatedMinutes} min
                                </span>
                                {task.dueDate && (
                                  <span className="font-semibold text-[#6b4d1b]">
                                    Fecha: {task.dueDate}
                                  </span>
                                )}
                              </div>
                              <h3 className="mt-2 text-base font-bold text-[#143d3c]">
                                {task.title}
                              </h3>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <select
                                value={task.status}
                                onChange={(e) =>
                                  updateTaskMutation.mutate({
                                    id: task.id,
                                    body: { status: e.target.value },
                                  })
                                }
                                className="rounded-full border border-[#c6dad0] bg-[#f7fbf8] px-3 py-1.5 text-xs font-semibold"
                              >
                                <option value="pending">Pendiente</option>
                                <option value="in_progress">En marcha</option>
                                <option value="done">Completada</option>
                              </select>
                              <button
                                type="button"
                                disabled={breakdownTaskMutation.isPending}
                                onClick={() => breakdownTaskMutation.mutate(task)}
                                className="inline-flex items-center gap-1.5 rounded-full border border-[#8ac0a7] bg-[#eef8f3] px-3 py-1.5 text-xs font-bold text-[#144c49] hover:bg-[#dff1e8] cursor-pointer"
                              >
                                <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                                Dividir en pasos
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteTaskMutation.mutate(task.id)}
                                aria-label="Eliminar tarea"
                                className="rounded-full p-1.5 text-[#7a908b] hover:bg-[#f6ecec] hover:text-[#9c2f2f] cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                              </button>
                            </div>
                          </div>

                          {steps.length > 0 && (
                            <div className="mt-4 space-y-1.5 border-t border-[#e5efe9] pt-3">
                              {steps.map((step, idx) => (
                                <label
                                  key={`${task.id}-step-${idx}`}
                                  className="flex cursor-pointer items-center gap-2.5 text-sm text-[#244c49]"
                                >
                                  <input
                                    type="checkbox"
                                    checked={step.done}
                                    onChange={() => {
                                      const next = steps.map((s, i) =>
                                        i === idx ? { ...s, done: !s.done } : s,
                                      );
                                      updateTaskMutation.mutate({
                                        id: task.id,
                                        body: { stepsJson: next },
                                      });
                                    }}
                                    className="h-4 w-4 accent-[#174f50]"
                                  />
                                  <span className={step.done ? "line-through text-[#718d87]" : ""}>
                                    {step.text}
                                  </span>
                                </label>
                              ))}
                            </div>
                          )}
                        </article>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* MIS EJERCICIOS */}
            {studentTab === "exercises" && (
              <SecondaryExercises
                sessions={sessions}
                saving={saveExerciseMutation.isPending}
                onSaveSession={async (payload) => {
                  await saveExerciseMutation.mutateAsync(payload);
                }}
              />
            )}

            {/* MI EVOLUCIÓN */}
            {studentTab === "evolution" && (
              <div className="space-y-5">
                {!evolution?.hasEnoughData && (
                  <div className="rounded-xl border border-[#ebd8b5] bg-[#fffaf0] p-4 text-xs leading-relaxed text-[#6b4d1b]">
                    Todavía hay pocos datos para comparar tendencias. Sigue registrando tareas y ejercicios durante varias semanas para ver tu evolución real.
                  </div>
                )}
                <div className="rounded-2xl border border-[#d2e2d9] bg-white p-5 sm:p-6">
                  <h2 className="text-lg font-bold">Práctica por bloques de ejercicios</h2>
                  <p className="text-xs text-[#54716c]">
                    Gráfico orientativo de actividad (nunca diagnóstico).
                  </p>
                  <div className="mt-4 h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={exerciseChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e3eee8" />
                        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                        <Tooltip />
                        <Bar dataKey="count" fill="#174f50" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}

            {/* MI FAMILIA */}
            {studentTab === "family" && (
              <div className="rounded-2xl border border-[#d2e2d9] bg-white p-6 space-y-4">
                <h2 className="text-lg font-bold">Espacio familiar y vinculación</h2>
                {isCloudMode ? (
                  <>
                    <p className="text-sm text-[#526c68]">
                      Genera un código revocable para autorizar a tu familia a ver tu evolución general. Tus reflexiones privadas de autoconocimiento no se comparten.
                    </p>
                    <button
                      type="button"
                      disabled={createInviteMutation.isPending}
                      onClick={() => createInviteMutation.mutate()}
                      className="inline-flex items-center gap-2 rounded-full bg-[#174f50] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#103d3f] cursor-pointer"
                    >
                      <UserCheck className="h-4 w-4" aria-hidden="true" />
                      Generar código de vinculación
                    </button>
                    <div className="space-y-2.5">
                      {relationships.map((rel) => (
                        <div
                          key={rel.id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dce8e1] bg-[#f9fcf9] px-4 py-3 text-sm"
                        >
                          <div>
                            <p className="font-mono text-base font-bold tracking-wider text-[#143d3c]">
                              {rel.inviteCode}
                            </p>
                            <p className="text-xs text-[#54716c]">
                              Estado: <strong>{rel.status}</strong>
                              {rel.guardianName ? ` · Tutor: ${rel.guardianName}` : ""}
                            </p>
                          </div>
                          {rel.status !== "revoked" && (
                            <button
                              type="button"
                              onClick={() => revokeLinkMutation.mutate(rel.id)}
                              className="rounded-full border border-[#d6b3b3] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#8c2d2d] hover:bg-[#fdf2f2] cursor-pointer"
                            >
                              Revocar acceso
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="space-y-3 text-sm text-[#526c68]">
                    <p>
                      Estás usando <strong>NUXA SECONDARY en modo gratuito sin registro</strong>: todo se guarda solo en este dispositivo. Puedes cambiar a la vista <strong>NUXA FAMILY</strong> en la parte superior para rellenar el formulario semanal familiar al instante.
                    </p>
                    <p className="text-xs text-[#647f7a]">
                      ¿Quieres cuentas separadas entre móvil del estudiante y móvil de los padres? Puedes{" "}
                      <Link
                        href="/login"
                        onClick={() => saveCheckoutReturn("/secondary")}
                        className="font-semibold text-[#174f50] underline"
                      >
                        iniciar sesión opcionalmente
                      </Link>
                      .
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* INFORMES & PRIVACIDAD RGPD */}
            {studentTab === "reports" && (
              <div className="rounded-2xl border border-[#d2e2d9] bg-white p-6 space-y-4">
                <h2 className="text-lg font-bold">Informes y derechos sobre tus datos (RGPD)</h2>
                <p className="text-sm text-[#526c68]">
                  Los informes mensuales automáticos con comparación oral/escrita llegarán en la Fase 2 (Insights). Desde hoy puedes exportar o borrar todos tus registros en un clic.
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex items-center gap-2 rounded-full border border-[#96bfa9] bg-[#eef7f2] px-5 py-2.5 text-sm font-semibold text-[#154946] hover:bg-[#e1f1e8] cursor-pointer"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Exportar mis datos (JSON)
                  </button>
                  <button
                    type="button"
                    onClick={handleClearAllData}
                    className="inline-flex items-center gap-2 rounded-full border border-[#dbb5b5] bg-white px-5 py-2.5 text-sm font-semibold text-[#8c2d2d] hover:bg-[#fdf2f2] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    Borrar mis datos de NUXA SECONDARY
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ==================== FAMILY WORKSPACE (NUXA FAMILY) ==================== */}
        {activeRole === "guardian" && (
          <div className="mt-6 space-y-6">
            <nav
              aria-label="Menú NUXA FAMILY"
              className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#e6d6bc] bg-white p-2"
            >
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: "summary", label: "Resumen familiar", icon: HeartHandshake },
                    { id: "weekly", label: "Seguimiento semanal", icon: ClipboardList },
                    { id: "evolution", label: "Evolución", icon: BarChart3 },
                    { id: "links", label: "Privacidad y datos", icon: Lock },
                  ] as const
                ).map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setFamilyTab(id)}
                    data-testid={`family-tab-${id}`}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                      familyTab === id
                        ? "bg-[#8f5b10] text-white"
                        : "text-[#5f4318] hover:bg-[#fdf4e4]"
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {label}
                  </button>
                ))}
              </div>

              {isCloudMode && linkedStudents.length > 0 && (
                <select
                  value={activeStudentId}
                  onChange={(e) => setSelectedStudentId(Number(e.target.value))}
                  className="rounded-xl border border-[#e2cfa9] bg-[#fffaf0] px-3 py-1.5 text-xs font-semibold text-[#543a11]"
                >
                  {linkedStudents.map((s) => (
                    <option key={s.id} value={s.id}>
                      Estudiante: {s.displayName} ({s.gradeLevel || "ESO"})
                    </option>
                  ))}
                </select>
              )}
            </nav>

            {/* RESUMEN FAMILIAR */}
            {familyTab === "summary" && (
              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-2xl border border-[#e6d6bc] bg-white p-5">
                  <p className="text-xs font-semibold uppercase text-[#7a5b2b]">
                    Tareas completadas
                  </p>
                  <p className="mt-2 text-3xl font-bold text-[#3e2909]">
                    {evolution?.tasksSummary?.done ?? 0} / {evolution?.tasksSummary?.total ?? 0}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#e6d6bc] bg-white p-5">
                  <p className="text-xs font-semibold uppercase text-[#7a5b2b]">
                    Observaciones registradas
                  </p>
                  <p className="mt-2 text-3xl font-bold text-[#3e2909]">{observations.length}</p>
                </div>
                <div className="rounded-2xl border border-[#e6d6bc] bg-white p-5">
                  <p className="text-xs font-semibold uppercase text-[#7a5b2b]">
                    Criterio no clínico
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#6b522c]">
                    Este panel acompaña la organización y las rutinas familiares. No sustituye una evaluación psicológica o de orientación educativa.
                  </p>
                </div>
              </div>
            )}

            {/* SEGUIMIENTO SEMANAL (10 VARIABLES × 4 ESCALAS) */}
            {familyTab === "weekly" && (
              <div className="rounded-2xl border border-[#e6d6bc] bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-[#3f2a0a]">
                      Formulario semanal familiar (aprox. 5 minutos)
                    </h2>
                    <p className="text-xs text-[#6f552e]">
                      Registra lo observado en casa esta semana sin emitir juicios ni etiquetas clínicas.
                    </p>
                  </div>
                  <input
                    type="date"
                    value={weekStartDate}
                    onChange={(e) => setWeekStartDate(e.target.value)}
                    className="rounded-xl border border-[#dfcaa4] px-3 py-2 text-xs font-semibold"
                  />
                </div>

                <div className="mt-5 space-y-3">
                  {WEEKLY_VARIABLES.map((v) => (
                    <div
                      key={v.key}
                      className="flex flex-col gap-2 rounded-xl border border-[#eee2cc] bg-[#fffcf7] p-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <span className="text-sm font-semibold text-[#3f2a0a]">{v.label}</span>
                      <div className="flex flex-wrap gap-1.5">
                        {SCALE_OPTIONS.map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() =>
                              setObsValues((prev) => ({ ...prev, [v.key]: opt.value }))
                            }
                            className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                              obsValues[v.key] === opt.value
                                ? "border-[#8f5b10] bg-[#8f5b10] text-white"
                                : "border-[#e0cfa9] bg-white text-[#5d4219] hover:bg-[#fdf4e4]"
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4">
                  <label className="text-xs font-semibold text-[#5d4219]">
                    Observaciones libres de la semana (opcional)
                  </label>
                  <textarea
                    rows={3}
                    value={obsNotes}
                    onChange={(e) => setObsNotes(e.target.value)}
                    placeholder="Ej. Esta semana le ayudó mucho preparar la mochila la noche anterior…"
                    className="mt-1 w-full rounded-xl border border-[#dfcaa4] p-3 text-sm focus:border-[#8f5b10] focus:outline-none"
                  />
                </div>

                <button
                  type="button"
                  disabled={saveObservationMutation.isPending}
                  onClick={() => saveObservationMutation.mutate()}
                  data-testid="button-save-weekly-observation"
                  className="mt-4 rounded-full bg-[#8f5b10] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#73480b] disabled:opacity-45 cursor-pointer"
                >
                  {saveObservationMutation.isPending ? "Guardando…" : "Guardar observación semanal"}
                </button>
              </div>
            )}

            {/* EVOLUCIÓN FAMILIAR */}
            {familyTab === "evolution" && (
              <div className="space-y-5">
                {!evolution?.hasEnoughData && (
                  <div className="rounded-xl border border-[#ebd8b5] bg-[#fffaf0] p-4 text-xs leading-relaxed text-[#6b4d1b]">
                    Aviso de fiabilidad: se necesitan al menos 2 semanas de registro para observar tendencias reales. No saques conclusiones a partir de una sola semana.
                  </div>
                )}
                <div className="rounded-2xl border border-[#e6d6bc] bg-white p-5 sm:p-6">
                  <h2 className="text-lg font-bold text-[#3f2a0a]">
                    Tendencia semanal (escala orientativa 1–3)
                  </h2>
                  <p className="text-xs text-[#6f552e]">
                    Muestra tendencias semanales, nunca un diagnóstico.
                  </p>
                  <div className="mt-4 h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={evolution?.weeklyTrend ?? []}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#efe5d2" />
                        <XAxis dataKey="week" tick={{ fontSize: 12 }} />
                        <YAxis domain={[0, 3]} tick={{ fontSize: 12 }} />
                        <Tooltip />
                        <Bar dataKey="averageScore" fill="#8f5b10" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}

            {/* PRIVACIDAD Y DATOS */}
            {familyTab === "links" && (
              <div className="rounded-2xl border border-[#e6d6bc] bg-white p-6 space-y-5">
                {isCloudMode && (
                  <div className="space-y-3 border-b border-[#efe4cf] pb-5">
                    <h2 className="text-lg font-bold text-[#3f2a0a]">
                      Vincular estudiante con código autorizado
                    </h2>
                    <div className="flex flex-col gap-3 sm:flex-row">
                      <input
                        value={inviteInput}
                        onChange={(e) => setInviteInput(e.target.value.toUpperCase())}
                        placeholder="Código de 8 caracteres (ej. A7K9M2P4)"
                        className="flex-1 rounded-xl border border-[#dfcaa4] px-3.5 py-2.5 font-mono text-sm uppercase"
                      />
                      <button
                        type="button"
                        disabled={!inviteInput.trim() || !guardianConsent || linkFamilyMutation.isPending}
                        onClick={() => linkFamilyMutation.mutate()}
                        className="rounded-full bg-[#8f5b10] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#73480b] disabled:opacity-45 cursor-pointer"
                      >
                        Vincular estudiante
                      </button>
                    </div>
                    <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#5d4219]">
                      <input
                        type="checkbox"
                        checked={guardianConsent}
                        onChange={(e) => setGuardianConsent(e.target.checked)}
                        className="mt-0.5 h-4 w-4 accent-[#8f5b10]"
                      />
                      <span>
                        Confirmo que soy padre, madre o tutor legal del menor y autorizo la vinculación bajo normativa RGPD/LOPDGDD.
                      </span>
                    </label>
                  </div>
                )}

                <div>
                  <h2 className="text-lg font-bold text-[#3f2a0a]">Privacidad y control de datos</h2>
                  <p className="mt-1 text-sm text-[#6f552e]">
                    En modo recurso gratuito todos los datos permanecen únicamente en este navegador sin enviarse a ningún servidor. Puedes exportarlos o borrarlos cuando quieras.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex items-center gap-2 rounded-full border border-[#d6be93] bg-[#fffaf0] px-5 py-2.5 text-sm font-semibold text-[#5a3e10] cursor-pointer"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Exportar datos (JSON)
                  </button>
                  <button
                    type="button"
                    onClick={handleClearAllData}
                    className="inline-flex items-center gap-2 rounded-full border border-[#dbb5b5] bg-white px-5 py-2.5 text-sm font-semibold text-[#8c2d2d] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    Borrar todos los datos
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
