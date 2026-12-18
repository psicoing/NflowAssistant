import { useMemo, useState } from "react";
import { Link } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BarChart3,
  BookOpen,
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

export default function SecondaryPage() {
  const { user, isLoading: authLoading } = useAuth();
  const queryClient = useQueryClient();

  // Onboarding state
  const [roleChoice, setRoleChoice] = useState<"student" | "guardian">("student");
  const [displayName, setDisplayName] = useState("");
  const [gradeLevel, setGradeLevel] = useState<"1ESO" | "2ESO" | "3ESO" | "4ESO">("1ESO");
  const [consentAccepted, setConsentAccepted] = useState(false);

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

  // Family link form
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

  const meQuery = useQuery<any>({
    queryKey: ["/api/secondary/me"],
    enabled: Boolean(user),
    retry: false,
  });

  const profile = meQuery.data?.profile ?? null;
  const linkedStudents: Array<{ id: number; displayName: string; gradeLevel: string | null; relationshipId: number }> =
    meQuery.data?.linkedStudents ?? [];
  const relationships: any[] = meQuery.data?.relationships ?? [];

  const activeStudentId =
    profile?.profileRole === "guardian"
      ? selectedStudentId ?? linkedStudents[0]?.id
      : profile?.id;

  const studentQueryParam =
    profile?.profileRole === "guardian" && activeStudentId
      ? `?studentProfileId=${activeStudentId}`
      : "";

  const tasksQuery = useQuery<any>({
    queryKey: [`/api/secondary/tasks${studentQueryParam}`],
    enabled: Boolean(profile && activeStudentId),
  });

  const exercisesQuery = useQuery<any>({
    queryKey: [`/api/secondary/exercises${studentQueryParam}`],
    enabled: Boolean(profile && activeStudentId),
  });

  const observationsQuery = useQuery<any>({
    queryKey: [`/api/secondary/observations${studentQueryParam}`],
    enabled: Boolean(profile && activeStudentId),
  });

  const evolutionQuery = useQuery<any>({
    queryKey: [`/api/secondary/evolution${studentQueryParam}`],
    enabled: Boolean(profile && activeStudentId),
  });

  const refreshAll = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/secondary/me"] });
    queryClient.invalidateQueries({ queryKey: [`/api/secondary/tasks${studentQueryParam}`] });
    queryClient.invalidateQueries({ queryKey: [`/api/secondary/exercises${studentQueryParam}`] });
    queryClient.invalidateQueries({ queryKey: [`/api/secondary/observations${studentQueryParam}`] });
    queryClient.invalidateQueries({ queryKey: [`/api/secondary/evolution${studentQueryParam}`] });
  };

  const createProfileMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/secondary/profile", {
        profileRole: roleChoice,
        displayName: displayName.trim() || user?.username || "Estudiante",
        gradeLevel: roleChoice === "student" ? gradeLevel : null,
        consentAccepted: true,
      });
      return res.json();
    },
    onSuccess: () => {
      refreshAll();
    },
  });

  const createTaskMutation = useMutation({
    mutationFn: async () => {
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
      refreshAll();
      showNotice("Tarea añadida a tu planificador semanal.");
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: async ({ id, body }: { id: number; body: Record<string, unknown> }) => {
      const res = await apiRequest("PATCH", `/api/secondary/tasks/${id}`, body);
      return res.json();
    },
    onSuccess: refreshAll,
  });

  const breakdownTaskMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("POST", `/api/secondary/tasks/${id}/breakdown`, {});
      return res.json();
    },
    onSuccess: () => {
      refreshAll();
      showNotice("Tarea dividida en pasos pequeños.");
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/secondary/tasks/${id}`);
    },
    onSuccess: refreshAll,
  });

  const saveExerciseMutation = useMutation({
    mutationFn: async (payload: {
      blockType: string;
      title: string;
      responsesJson: Record<string, unknown>;
    }) => {
      const res = await apiRequest("POST", "/api/secondary/exercises", payload);
      return res.json();
    },
    onSuccess: refreshAll,
  });

  const createInviteMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/secondary/family/invite", {});
      return res.json();
    },
    onSuccess: () => {
      refreshAll();
      showNotice("Código familiar generado. Compártelo con tu padre, madre o tutor.");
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
      refreshAll();
      showNotice("Vínculo familiar activado correctamente.");
    },
  });

  const revokeLinkMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("POST", `/api/secondary/family/${id}/revoke`, {});
      return res.json();
    },
    onSuccess: () => {
      refreshAll();
      showNotice("Vínculo familiar revocado.");
    },
  });

  const saveObservationMutation = useMutation({
    mutationFn: async () => {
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
      refreshAll();
      showNotice("Observación semanal guardada.");
    },
  });

  const deleteProfileMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", "/api/secondary/profile");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/secondary/me"] });
      showNotice("Tus datos de NUXA SECONDARY han sido eliminados.");
    },
  });

  const tasks: any[] = tasksQuery.data?.tasks ?? [];
  const sessions: any[] = exercisesQuery.data?.sessions ?? [];
  const observations: any[] = observationsQuery.data?.observations ?? [];
  const evolution = evolutionQuery.data;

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
    const res = await fetch("/api/secondary/export", { credentials: "include" });
    if (!res.ok) return;
    const data = await res.json();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nuxa-secondary-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#f5f8f5] text-[#153b3a]">
      <SEOHead
        title="NUXA SECONDARY · Acompañamiento educativo inteligente (12–16 años · ESO)"
        description="Acompañamiento educativo para adolescentes de ESO y familias: organización, síntesis, gestión del tiempo y seguimiento evolutivo no diagnóstico."
        canonicalUrl="https://nuxa.life/secondary"
      />
      <Header />

      <main className="mx-auto max-w-6xl px-4 pb-16 pt-24 sm:px-6 sm:pt-28">
        {/* Top Hero Banner */}
        <section className="rounded-[1.75rem] border border-[#234d4c] bg-[#143737] p-6 text-[#eef5ef] shadow-md sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#9ec8b2]/35 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#d6e69a]">
                <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                NUXA SECONDARY · ESO (12–16 años)
              </span>
              <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-4xl">
                Comprender cómo aprendes para sacar todo tu potencial
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#cfe2d8] sm:text-base">
                Organización semanal, síntesis, gestión del tiempo y seguimiento familiar en un espacio diseñado para adolescentes y familias. Herramienta educativa y orientativa, nunca diagnóstica.
              </p>
            </div>
            {profile && (
              <div className="shrink-0 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-xs">
                <p className="font-semibold text-[#d6e69a]">
                  {profile.profileRole === "student" ? "NUXA STUDENT" : "NUXA FAMILY"}
                </p>
                <p className="mt-0.5 text-sm font-bold text-white">{profile.displayName}</p>
                {profile.gradeLevel && (
                  <p className="text-[#cfe2d8]">Curso: {profile.gradeLevel}</p>
                )}
              </div>
            )}
          </div>
        </section>

        {statusMessage && (
          <div className="mt-5 flex items-center gap-2 rounded-xl border border-[#95cea9] bg-[#e9f7ef] px-4 py-3 text-sm font-semibold text-[#154d38]">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            {statusMessage}
          </div>
        )}

        {/* Loading */}
        {(authLoading || (user && meQuery.isLoading)) && (
          <div className="mt-8 rounded-2xl border border-[#d3e2da] bg-white p-10 text-center text-sm text-[#54716c]">
            Cargando NUXA SECONDARY…
          </div>
        )}

        {/* NOT LOGGED IN */}
        {!authLoading && !user && (
          <section className="mt-8 grid gap-5 md:grid-cols-3">
            <article className="rounded-2xl border border-[#d2e2d9] bg-white p-6">
              <BookOpen className="h-6 w-6 text-[#174f50]" aria-hidden="true" />
              <h2 className="mt-3 text-lg font-bold">NUXA STUDENT</h2>
              <p className="mt-1.5 text-sm text-[#506a66]">
                Planificador semanal, división de trabajos en pasos pequeños, ejercicios de síntesis, checklist de revisión y autoconocimiento sin tono infantil.
              </p>
            </article>
            <article className="rounded-2xl border border-[#d2e2d9] bg-white p-6">
              <HeartHandshake className="h-6 w-6 text-[#8f5b10]" aria-hidden="true" />
              <h2 className="mt-3 text-lg font-bold">NUXA FAMILY</h2>
              <p className="mt-1.5 text-sm text-[#506a66]">
                Espacio privado para padres o tutores autorizados con formulario semanal de 5 minutos (10 variables) y evolución clara sin invadir la privacidad del adolescente.
              </p>
            </article>
            <article className="rounded-2xl border border-[#d2e2d9] bg-white p-6">
              <ShieldCheck className="h-6 w-6 text-[#253c6c]" aria-hidden="true" />
              <h2 className="mt-3 text-lg font-bold">Privacidad y rigor</h2>
              <p className="mt-1.5 text-sm text-[#506a66]">
                Separación estricta entre cuentas de estudiantes y tutores, consentimiento parental verificable, exportación/borrado RGPD y cero diagnósticos automáticos.
              </p>
            </article>
            <div className="md:col-span-3 rounded-2xl border border-[#c8ded2] bg-white p-6 text-center">
              <p className="text-sm text-[#4a6561]">
                Inicia sesión con tu cuenta de NUXA para crear tu perfil de estudiante (12–16 años) o de familia.
              </p>
              <Link
                href="/login"
                onClick={() => saveCheckoutReturn("/secondary")}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#174f50] px-7 py-3 text-sm font-semibold text-white hover:bg-[#103d3f]"
                data-testid="button-secondary-login"
              >
                Iniciar sesión y entrar en NUXA SECONDARY
              </Link>
            </div>
          </section>
        )}

        {/* ONBOARDING: CREATE STUDENT OR GUARDIAN PROFILE */}
        {user && !meQuery.isLoading && !profile && (
          <section className="mx-auto mt-8 max-w-2xl rounded-2xl border border-[#cfe0d7] bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-bold text-[#143d3c]">
              Elige tu perfil en NUXA SECONDARY
            </h2>
            <p className="mt-1 text-sm text-[#516c68]">
              Las cuentas de estudiante y de familia están separadas por diseño para proteger la autonomía y la privacidad del menor.
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setRoleChoice("student")}
                data-testid="onboarding-role-student"
                className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                  roleChoice === "student"
                    ? "border-[#174f50] bg-[#edf6f1] ring-1 ring-[#174f50]"
                    : "border-[#d2e2d9] bg-white hover:border-[#8bbba5]"
                }`}
              >
                <GraduationCap className="h-5 w-5 text-[#174f50]" aria-hidden="true" />
                <p className="mt-2 font-bold text-[#143d3c]">Soy estudiante (12–16 años)</p>
                <p className="mt-1 text-xs text-[#516c68]">
                  Planificador semanal, 5 bloques de ejercicios y código revocable para vincular a tu familia.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setRoleChoice("guardian")}
                data-testid="onboarding-role-guardian"
                className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                  roleChoice === "guardian"
                    ? "border-[#8f5b10] bg-[#fff8ec] ring-1 ring-[#8f5b10]"
                    : "border-[#d2e2d9] bg-white hover:border-[#d3b27e]"
                }`}
              >
                <Users className="h-5 w-5 text-[#8f5b10]" aria-hidden="true" />
                <p className="mt-2 font-bold text-[#4a320d]">Soy padre, madre o tutor legal</p>
                <p className="mt-1 text-xs text-[#6f552e]">
                  Seguimiento semanal en 5 minutos y evolución de los estudiantes que autorices con código.
                </p>
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#335854]">
                  Nombre o alias visible en NUXA SECONDARY
                </label>
                <input
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={roleChoice === "student" ? "Ej. Alex" : "Ej. Marta (madre)"}
                  className="mt-1 w-full rounded-xl border border-[#cadcd2] px-3.5 py-2.5 text-sm focus:border-[#174f50] focus:outline-none"
                />
              </div>

              {roleChoice === "student" && (
                <div>
                  <label className="text-xs font-semibold text-[#335854]">Curso actual</label>
                  <select
                    value={gradeLevel}
                    onChange={(e) => setGradeLevel(e.target.value as any)}
                    className="mt-1 w-full rounded-xl border border-[#cadcd2] bg-white px-3.5 py-2.5 text-sm focus:border-[#174f50] focus:outline-none"
                  >
                    <option value="1ESO">1.º de ESO</option>
                    <option value="2ESO">2.º de ESO</option>
                    <option value="3ESO">3.º de ESO</option>
                    <option value="4ESO">4.º de ESO</option>
                  </select>
                </div>
              )}

              <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#dce8e1] bg-[#f8fbf8] p-3.5 text-xs leading-relaxed text-[#425e5a]">
                <input
                  type="checkbox"
                  checked={consentAccepted}
                  onChange={(e) => setConsentAccepted(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#174f50]"
                />
                <span>
                  Entiendo que NUXA SECONDARY es un espacio educativo y orientativo (no emite diagnósticos clínicos ni sustituye a orientadores o psicólogos) y acepto el tratamiento mínimo de datos conforme al RGPD y protección de menores.
                </span>
              </label>

              <button
                type="button"
                disabled={!consentAccepted || createProfileMutation.isPending}
                onClick={() => createProfileMutation.mutate()}
                data-testid="button-create-secondary-profile"
                className="w-full rounded-full bg-[#174f50] px-6 py-3 text-sm font-semibold text-white hover:bg-[#103d3f] disabled:opacity-45 cursor-pointer"
              >
                {createProfileMutation.isPending ? "Creando perfil…" : "Activar mi espacio en NUXA SECONDARY"}
              </button>
            </div>
          </section>
        )}

        {/* ==================== STUDENT WORKSPACE (NUXA STUDENT) ==================== */}
        {profile?.profileRole === "student" && (
          <div className="mt-6 space-y-6">
            {/* Student-specific menu */}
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

            {/* MI SEMANA (Weekly Planner + Step Breakdown) */}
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
                      const steps: Array<{ text: string; done: boolean }> = Array.isArray(task.stepsJson)
                        ? task.stepsJson
                        : [];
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
                                onClick={() => breakdownTaskMutation.mutate(task.id)}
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

            {/* MIS EJERCICIOS (5 blocks) */}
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
              <div className="rounded-2xl border border-[#d2e2d9] bg-white p-6 space-y-5">
                <div>
                  <h2 className="text-lg font-bold">Vínculo con padre, madre o tutor</h2>
                  <p className="mt-1 text-sm text-[#526c68]">
                    Genera un código único para autorizar a tu familia a ver tu evolución general y registrar seguimiento semanal. Tus reflexiones privadas de autoconocimiento no se comparten.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={createInviteMutation.isPending}
                  onClick={() => createInviteMutation.mutate()}
                  data-testid="button-generate-family-code"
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
              </div>
            )}

            {/* INFORMES & PRIVACIDAD RGPD */}
            {studentTab === "reports" && (
              <div className="rounded-2xl border border-[#d2e2d9] bg-white p-6 space-y-4">
                <h2 className="text-lg font-bold">Informes y derechos sobre tus datos (RGPD)</h2>
                <p className="text-sm text-[#526c68]">
                  Los informes mensuales automáticos con comparación oral/escrita llegarán en la Fase 2 (Insights). Desde hoy puedes exportar o eliminar tus registros de NUXA SECONDARY en cualquier momento.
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
                    onClick={() => {
                      if (window.confirm("¿Seguro que quieres eliminar tu perfil y todos tus registros de NUXA SECONDARY?")) {
                        deleteProfileMutation.mutate();
                      }
                    }}
                    className="inline-flex items-center gap-2 rounded-full border border-[#dbb5b5] bg-white px-5 py-2.5 text-sm font-semibold text-[#8c2d2d] hover:bg-[#fdf2f2] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    Eliminar mis datos de NUXA SECONDARY
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ==================== FAMILY WORKSPACE (NUXA FAMILY) ==================== */}
        {profile?.profileRole === "guardian" && (
          <div className="mt-6 space-y-6">
            {/* Guardian-specific menu (distinct from student menu) */}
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
                    { id: "links", label: "Vínculos y privacidad", icon: Lock },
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

              {linkedStudents.length > 0 && (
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

            {/* No linked student yet */}
            {linkedStudents.length === 0 && familyTab !== "links" && (
              <div className="rounded-2xl border border-[#e6d6bc] bg-white p-6 text-center">
                <p className="text-sm font-semibold text-[#4a320d]">
                  Todavía no tienes ningún estudiante vinculado.
                </p>
                <p className="mt-1 text-xs text-[#6f552e]">
                  Pide al estudiante su código de 8 caracteres desde «Mi familia» e introdúcelo en «Vínculos y privacidad».
                </p>
                <button
                  type="button"
                  onClick={() => setFamilyTab("links")}
                  className="mt-4 rounded-full bg-[#8f5b10] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#73480b] cursor-pointer"
                >
                  Vincular un estudiante ahora
                </button>
              </div>
            )}

            {/* RESUMEN FAMILIAR */}
            {familyTab === "summary" && linkedStudents.length > 0 && (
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
                  <p className="mt-2 text-3xl font-bold text-[#3e2909]">
                    {observations.length}
                  </p>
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
            {familyTab === "weekly" && linkedStudents.length > 0 && (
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
            {familyTab === "evolution" && linkedStudents.length > 0 && (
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

            {/* VÍNCULOS Y PRIVACIDAD */}
            {familyTab === "links" && (
              <div className="rounded-2xl border border-[#e6d6bc] bg-white p-6 space-y-5">
                <div>
                  <h2 className="text-lg font-bold text-[#3f2a0a]">
                    Vincular estudiante con código autorizado
                  </h2>
                  <p className="mt-1 text-sm text-[#6f552e]">
                    Introduce el código generado por el estudiante desde su cuenta. Solo accederás a tendencias generales y seguimiento, nunca a sus reflexiones privadas.
                  </p>
                </div>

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
                    data-testid="button-link-student-code"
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
                    Confirmo que soy padre, madre o tutor legal del menor y autorizo la vinculación educativa en NUXA SECONDARY bajo normativa RGPD/LOPDGDD.
                  </span>
                </label>

                <div className="flex flex-wrap gap-3 border-t border-[#efe4cf] pt-4">
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex items-center gap-2 rounded-full border border-[#d6be93] bg-[#fffaf0] px-5 py-2.5 text-sm font-semibold text-[#5a3e10] cursor-pointer"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Exportar mis datos (JSON)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm("¿Seguro que quieres eliminar tu perfil familiar de NUXA SECONDARY?")) {
                        deleteProfileMutation.mutate();
                      }
                    }}
                    className="inline-flex items-center gap-2 rounded-full border border-[#dbb5b5] bg-white px-5 py-2.5 text-sm font-semibold text-[#8c2d2d] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    Eliminar perfil familiar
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
