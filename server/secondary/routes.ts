import type { Express, Request, Response } from "express";
import crypto from "crypto";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db, pool } from "../db";
import {
  secondaryAuditEvents,
  secondaryExerciseSessions,
  secondaryFamilyRelationships,
  secondaryProfiles,
  secondaryTasks,
  secondaryWeeklyObservations,
} from "@shared/schema";
import { createChatAiClient, chatAiReadiness } from "../chat-ai-client";

const OBSERVATION_VARIABLES = [
  "organizacion_tareas",
  "finalizacion_actividades",
  "entrega_trabajos",
  "preparacion_examenes",
  "atencion_concentracion",
  "gestion_tiempo",
  "expresion_escrita",
  "necesidad_recordatorios",
  "frustracion_tareas",
  "estado_emocional",
] as const;

const OBSERVATION_SCALE = [
  "bien",
  "necesita_ayuda",
  "presenta_dificultades",
  "no_observado",
] as const;

type ObservationValue = (typeof OBSERVATION_SCALE)[number];

let schemaReadyPromise: Promise<void> | null = null;

export function ensureSecondaryTables(): Promise<void> {
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS secondary_profiles (
          id SERIAL PRIMARY KEY,
          user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
          profile_role TEXT NOT NULL,
          display_name TEXT NOT NULL,
          grade_level TEXT,
          consent_status TEXT NOT NULL DEFAULT 'accepted',
          consent_recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS secondary_family_relationships (
          id SERIAL PRIMARY KEY,
          student_profile_id INTEGER NOT NULL REFERENCES secondary_profiles(id) ON DELETE CASCADE,
          guardian_profile_id INTEGER REFERENCES secondary_profiles(id) ON DELETE SET NULL,
          invite_code TEXT NOT NULL UNIQUE,
          status TEXT NOT NULL DEFAULT 'pending',
          consent_accepted_at TIMESTAMPTZ,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          revoked_at TIMESTAMPTZ
        );
        CREATE INDEX IF NOT EXISTS secondary_family_student_idx ON secondary_family_relationships(student_profile_id);
        CREATE INDEX IF NOT EXISTS secondary_family_guardian_idx ON secondary_family_relationships(guardian_profile_id);

        CREATE TABLE IF NOT EXISTS secondary_tasks (
          id SERIAL PRIMARY KEY,
          student_profile_id INTEGER NOT NULL REFERENCES secondary_profiles(id) ON DELETE CASCADE,
          subject TEXT NOT NULL,
          title TEXT NOT NULL,
          task_type TEXT NOT NULL DEFAULT 'task',
          due_date TEXT,
          estimated_minutes INTEGER DEFAULT 30,
          priority TEXT NOT NULL DEFAULT 'medium',
          status TEXT NOT NULL DEFAULT 'pending',
          steps_json JSON DEFAULT '[]'::json,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE INDEX IF NOT EXISTS secondary_tasks_student_idx ON secondary_tasks(student_profile_id);

        CREATE TABLE IF NOT EXISTS secondary_exercise_sessions (
          id SERIAL PRIMARY KEY,
          student_profile_id INTEGER NOT NULL REFERENCES secondary_profiles(id) ON DELETE CASCADE,
          block_type TEXT NOT NULL,
          title TEXT NOT NULL,
          responses_json JSON DEFAULT '{}'::json,
          completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE INDEX IF NOT EXISTS secondary_exercises_student_idx ON secondary_exercise_sessions(student_profile_id);

        CREATE TABLE IF NOT EXISTS secondary_weekly_observations (
          id SERIAL PRIMARY KEY,
          student_profile_id INTEGER NOT NULL REFERENCES secondary_profiles(id) ON DELETE CASCADE,
          guardian_profile_id INTEGER NOT NULL REFERENCES secondary_profiles(id) ON DELETE CASCADE,
          week_start_date TEXT NOT NULL,
          variables_json JSON NOT NULL,
          notes TEXT DEFAULT '',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE INDEX IF NOT EXISTS secondary_observations_student_idx ON secondary_weekly_observations(student_profile_id);

        CREATE TABLE IF NOT EXISTS secondary_audit_events (
          id SERIAL PRIMARY KEY,
          actor_user_id INTEGER NOT NULL,
          target_profile_id INTEGER,
          action TEXT NOT NULL,
          metadata_json JSON DEFAULT '{}'::json,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE INDEX IF NOT EXISTS secondary_audit_actor_idx ON secondary_audit_events(actor_user_id);
      `);
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  return schemaReadyPromise;
}

function getSessionUserId(req: Request): number | null {
  const id = (req.session as any)?.userId;
  return typeof id === "number" && Number.isFinite(id) ? id : null;
}

async function logAudit(
  actorUserId: number,
  action: string,
  targetProfileId?: number | null,
  metadataJson: Record<string, unknown> = {},
) {
  try {
    await db.insert(secondaryAuditEvents).values({
      actorUserId,
      targetProfileId: targetProfileId ?? null,
      action,
      metadataJson,
    });
  } catch (err) {
    console.error("[secondary] audit log failed:", err);
  }
}

async function getProfileByUserId(userId: number) {
  const rows = await db
    .select()
    .from(secondaryProfiles)
    .where(eq(secondaryProfiles.userId, userId))
    .limit(1);
  return rows[0] ?? null;
}

async function resolveAuthorizedStudentProfileId(
  viewerProfile: typeof secondaryProfiles.$inferSelect,
  requestedStudentProfileId?: number,
): Promise<number | null> {
  if (viewerProfile.profileRole === "student") {
    return viewerProfile.id;
  }
  if (viewerProfile.profileRole === "guardian") {
    const links = await db
      .select()
      .from(secondaryFamilyRelationships)
      .where(
        and(
          eq(secondaryFamilyRelationships.guardianProfileId, viewerProfile.id),
          eq(secondaryFamilyRelationships.status, "active"),
        ),
      );
    if (links.length === 0) return null;
    if (requestedStudentProfileId) {
      const match = links.find((l) => l.studentProfileId === requestedStudentProfileId);
      return match ? match.studentProfileId : null;
    }
    return links[0].studentProfileId;
  }
  return null;
}

function generateInviteCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.randomBytes(8);
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += alphabet[bytes[i] % alphabet.length];
  }
  return code;
}

function buildFallbackSteps(title: string, subject: string, taskType: string): Array<{ text: string; done: boolean }> {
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
    { text: `Leer el enunciado completo de "${title}" (${subject}) y subrayar qué piden exactamente`, done: false },
    { text: "Reunir apuntes, libro o materiales necesarios antes de empezar", done: false },
    { text: "Hacer un guion o esquema breve con los puntos principales", done: false },
    { text: "Redactar o resolver la primera versión por bloques de 15–20 minutos", done: false },
    { text: "Comprobar con la lista de revisión si falta alguna pregunta o página", done: false },
    { text: "Guardar y entregar dentro del plazo", done: false },
  ];
}

export function registerSecondaryRoutes(app: Express) {
  // Ensure tables exist for all /api/secondary/* calls
  app.use("/api/secondary", async (_req, res, next) => {
    try {
      await ensureSecondaryTables();
      next();
    } catch (err) {
      console.error("[secondary] schema bootstrap error:", err);
      res.status(500).json({ message: "No se pudo inicializar el módulo NUXA SECONDARY." });
    }
  });

  // GET /api/secondary/me
  app.get("/api/secondary/me", async (req: Request, res: Response) => {
    const userId = getSessionUserId(req);
    if (!userId) return res.status(401).json({ message: "Inicia sesión para acceder a NUXA SECONDARY." });

    const profile = await getProfileByUserId(userId);
    if (!profile) {
      return res.json({ profile: null, relationships: [], linkedStudents: [] });
    }

    if (profile.profileRole === "student") {
      const links = await db
        .select()
        .from(secondaryFamilyRelationships)
        .where(eq(secondaryFamilyRelationships.studentProfileId, profile.id))
        .orderBy(desc(secondaryFamilyRelationships.createdAt));

      const enriched = await Promise.all(
        links.map(async (link) => {
          let guardianName: string | null = null;
          if (link.guardianProfileId) {
            const g = await db
              .select({ displayName: secondaryProfiles.displayName })
              .from(secondaryProfiles)
              .where(eq(secondaryProfiles.id, link.guardianProfileId))
              .limit(1);
            guardianName = g[0]?.displayName ?? null;
          }
          return { ...link, guardianName };
        }),
      );

      return res.json({ profile, relationships: enriched, linkedStudents: [] });
    }

    // Guardian profile
    const links = await db
      .select()
      .from(secondaryFamilyRelationships)
      .where(eq(secondaryFamilyRelationships.guardianProfileId, profile.id))
      .orderBy(desc(secondaryFamilyRelationships.createdAt));

    const linkedStudents = await Promise.all(
      links
        .filter((l) => l.status === "active")
        .map(async (link) => {
          const s = await db
            .select({
              id: secondaryProfiles.id,
              displayName: secondaryProfiles.displayName,
              gradeLevel: secondaryProfiles.gradeLevel,
            })
            .from(secondaryProfiles)
            .where(eq(secondaryProfiles.id, link.studentProfileId))
            .limit(1);
          return s[0] ? { ...s[0], relationshipId: link.id } : null;
        }),
    );

    return res.json({
      profile,
      relationships: links,
      linkedStudents: linkedStudents.filter(Boolean),
    });
  });

  // POST /api/secondary/profile
  const createProfileSchema = z.object({
    profileRole: z.enum(["student", "guardian"]),
    displayName: z.string().trim().min(2).max(80),
    gradeLevel: z.enum(["1ESO", "2ESO", "3ESO", "4ESO"]).nullable().optional(),
    consentAccepted: z.literal(true),
  });

  app.post("/api/secondary/profile", async (req: Request, res: Response) => {
    const userId = getSessionUserId(req);
    if (!userId) return res.status(401).json({ message: "No autenticado." });

    const parsed = createProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Datos de perfil incompletos o consentimiento no confirmado." });
    }

    const existing = await getProfileByUserId(userId);
    if (existing) {
      return res.status(409).json({ message: "Ya tienes un perfil creado en NUXA SECONDARY.", profile: existing });
    }

    const { profileRole, displayName, gradeLevel } = parsed.data;
    const [created] = await db
      .insert(secondaryProfiles)
      .values({
        userId,
        profileRole,
        displayName,
        gradeLevel: profileRole === "student" ? gradeLevel ?? "1ESO" : null,
        consentStatus: "accepted",
      })
      .returning();

    await logAudit(userId, "profile_created", created.id, { profileRole, gradeLevel: created.gradeLevel });
    return res.status(201).json({ profile: created });
  });

  // POST /api/secondary/family/invite (Student creates revocable invite code)
  app.post("/api/secondary/family/invite", async (req: Request, res: Response) => {
    const userId = getSessionUserId(req);
    if (!userId) return res.status(401).json({ message: "No autenticado." });

    const profile = await getProfileByUserId(userId);
    if (!profile || profile.profileRole !== "student") {
      return res.status(403).json({ message: "Solo un perfil de estudiante puede generar un código familiar." });
    }

    const inviteCode = generateInviteCode();
    const [created] = await db
      .insert(secondaryFamilyRelationships)
      .values({
        studentProfileId: profile.id,
        inviteCode,
        status: "pending",
      })
      .returning();

    await logAudit(userId, "family_invite_created", profile.id, { relationshipId: created.id });
    return res.status(201).json({ relationship: created });
  });

  // POST /api/secondary/family/link (Guardian links with student's code + consent)
  const linkSchema = z.object({
    inviteCode: z.string().trim().min(6).max(16),
    legalConsentAccepted: z.literal(true),
  });

  app.post("/api/secondary/family/link", async (req: Request, res: Response) => {
    const userId = getSessionUserId(req);
    if (!userId) return res.status(401).json({ message: "No autenticado." });

    const profile = await getProfileByUserId(userId);
    if (!profile || profile.profileRole !== "guardian") {
      return res.status(403).json({ message: "Solo un perfil de padre/madre o tutor puede vincular un código." });
    }

    const parsed = linkSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Introduce un código válido y confirma la autorización parental." });
    }

    const code = parsed.data.inviteCode.toUpperCase();
    const rows = await db
      .select()
      .from(secondaryFamilyRelationships)
      .where(eq(secondaryFamilyRelationships.inviteCode, code))
      .limit(1);
    const link = rows[0];

    if (!link || link.status !== "pending") {
      return res.status(404).json({ message: "Código no encontrado o ya utilizado." });
    }

    const [updated] = await db
      .update(secondaryFamilyRelationships)
      .set({
        guardianProfileId: profile.id,
        status: "active",
        consentAcceptedAt: new Date(),
      })
      .where(eq(secondaryFamilyRelationships.id, link.id))
      .returning();

    await logAudit(userId, "family_linked", link.studentProfileId, {
      relationshipId: link.id,
      guardianProfileId: profile.id,
    });
    return res.json({ relationship: updated });
  });

  // POST /api/secondary/family/:id/revoke
  app.post("/api/secondary/family/:id/revoke", async (req: Request, res: Response) => {
    const userId = getSessionUserId(req);
    if (!userId) return res.status(401).json({ message: "No autenticado." });

    const profile = await getProfileByUserId(userId);
    if (!profile) return res.status(403).json({ message: "Perfil requerido." });

    const relId = Number(req.params.id);
    if (!Number.isFinite(relId)) return res.status(400).json({ message: "ID inválido." });

    const rows = await db
      .select()
      .from(secondaryFamilyRelationships)
      .where(eq(secondaryFamilyRelationships.id, relId))
      .limit(1);
    const rel = rows[0];
    if (!rel) return res.status(404).json({ message: "Vínculo no encontrado." });

    const authorized =
      rel.studentProfileId === profile.id || rel.guardianProfileId === profile.id;
    if (!authorized) return res.status(403).json({ message: "Sin permiso sobre este vínculo." });

    const [updated] = await db
      .update(secondaryFamilyRelationships)
      .set({ status: "revoked", revokedAt: new Date() })
      .where(eq(secondaryFamilyRelationships.id, relId))
      .returning();

    await logAudit(userId, "family_revoked", rel.studentProfileId, { relationshipId: relId });
    return res.json({ relationship: updated });
  });

  // GET /api/secondary/tasks
  app.get("/api/secondary/tasks", async (req: Request, res: Response) => {
    const userId = getSessionUserId(req);
    if (!userId) return res.status(401).json({ message: "No autenticado." });

    const profile = await getProfileByUserId(userId);
    if (!profile) return res.status(403).json({ message: "Perfil requerido." });

    const reqStudentId = req.query.studentProfileId ? Number(req.query.studentProfileId) : undefined;
    const studentProfileId = await resolveAuthorizedStudentProfileId(profile, reqStudentId);
    if (!studentProfileId) return res.json({ tasks: [] });

    const tasks = await db
      .select()
      .from(secondaryTasks)
      .where(eq(secondaryTasks.studentProfileId, studentProfileId))
      .orderBy(desc(secondaryTasks.createdAt));

    return res.json({ tasks });
  });

  // POST /api/secondary/tasks
  const createTaskSchema = z.object({
    subject: z.string().trim().min(1).max(80),
    title: z.string().trim().min(1).max(160),
    taskType: z.enum(["task", "exam"]).default("task"),
    dueDate: z.string().trim().max(20).optional().nullable(),
    estimatedMinutes: z.number().int().min(5).max(600).optional(),
    priority: z.enum(["low", "medium", "high"]).default("medium"),
  });

  app.post("/api/secondary/tasks", async (req: Request, res: Response) => {
    const userId = getSessionUserId(req);
    if (!userId) return res.status(401).json({ message: "No autenticado." });

    const profile = await getProfileByUserId(userId);
    if (!profile || profile.profileRole !== "student") {
      return res.status(403).json({ message: "Solo el estudiante puede crear tareas en su planificador." });
    }

    const parsed = createTaskSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Revisa los campos de la tarea." });
    }

    const [created] = await db
      .insert(secondaryTasks)
      .values({
        studentProfileId: profile.id,
        subject: parsed.data.subject,
        title: parsed.data.title,
        taskType: parsed.data.taskType,
        dueDate: parsed.data.dueDate || null,
        estimatedMinutes: parsed.data.estimatedMinutes ?? 30,
        priority: parsed.data.priority,
        status: "pending",
        stepsJson: [],
      })
      .returning();

    return res.status(201).json({ task: created });
  });

  // PATCH /api/secondary/tasks/:id
  const updateTaskSchema = z.object({
    status: z.enum(["pending", "in_progress", "done"]).optional(),
    priority: z.enum(["low", "medium", "high"]).optional(),
    stepsJson: z.array(z.object({ text: z.string().min(1).max(240), done: z.boolean() })).optional(),
  });

  app.patch("/api/secondary/tasks/:id", async (req: Request, res: Response) => {
    const userId = getSessionUserId(req);
    if (!userId) return res.status(401).json({ message: "No autenticado." });

    const profile = await getProfileByUserId(userId);
    if (!profile || profile.profileRole !== "student") {
      return res.status(403).json({ message: "Solo el estudiante puede modificar sus tareas." });
    }

    const taskId = Number(req.params.id);
    if (!Number.isFinite(taskId)) return res.status(400).json({ message: "ID inválido." });

    const parsed = updateTaskSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: "Datos inválidos." });

    const [updated] = await db
      .update(secondaryTasks)
      .set({
        ...(parsed.data.status ? { status: parsed.data.status } : {}),
        ...(parsed.data.priority ? { priority: parsed.data.priority } : {}),
        ...(parsed.data.stepsJson ? { stepsJson: parsed.data.stepsJson } : {}),
        updatedAt: new Date(),
      })
      .where(and(eq(secondaryTasks.id, taskId), eq(secondaryTasks.studentProfileId, profile.id)))
      .returning();

    if (!updated) return res.status(404).json({ message: "Tarea no encontrada." });
    return res.json({ task: updated });
  });

  // DELETE /api/secondary/tasks/:id
  app.delete("/api/secondary/tasks/:id", async (req: Request, res: Response) => {
    const userId = getSessionUserId(req);
    if (!userId) return res.status(401).json({ message: "No autenticado." });

    const profile = await getProfileByUserId(userId);
    if (!profile || profile.profileRole !== "student") {
      return res.status(403).json({ message: "No autorizado." });
    }

    const taskId = Number(req.params.id);
    if (!Number.isFinite(taskId)) return res.status(400).json({ message: "ID inválido." });

    await db
      .delete(secondaryTasks)
      .where(and(eq(secondaryTasks.id, taskId), eq(secondaryTasks.studentProfileId, profile.id)));

    return res.json({ ok: true });
  });

  // POST /api/secondary/tasks/:id/breakdown (Divides big task into small actionable steps via AI or smart fallback)
  app.post("/api/secondary/tasks/:id/breakdown", async (req: Request, res: Response) => {
    const userId = getSessionUserId(req);
    if (!userId) return res.status(401).json({ message: "No autenticado." });

    const profile = await getProfileByUserId(userId);
    if (!profile || profile.profileRole !== "student") {
      return res.status(403).json({ message: "Solo el estudiante puede generar pasos para sus tareas." });
    }

    const taskId = Number(req.params.id);
    const rows = await db
      .select()
      .from(secondaryTasks)
      .where(and(eq(secondaryTasks.id, taskId), eq(secondaryTasks.studentProfileId, profile.id)))
      .limit(1);
    const task = rows[0];
    if (!task) return res.status(404).json({ message: "Tarea no encontrada." });

    let steps = buildFallbackSteps(task.title, task.subject, task.taskType);
    let source: "ai" | "structured" = "structured";

    try {
      const readiness = chatAiReadiness();
      if (readiness.configured) {
        const client = createChatAiClient();
        const completion = await client.chat.completions.create({
          model: readiness.model,
          temperature: 0.3,
          max_tokens: 350,
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content:
                "Eres un orientador de hábitos de estudio para adolescentes de 12 a 16 años (ESO). Divide la tarea en 5 o 6 pasos pequeños, concretos y realizables sin hacer los deberes por el estudiante ni usar tono infantil o etiquetas negativas. Responde SOLO JSON con {\"steps\": [\"paso 1\", ...]}.",
            },
            {
              role: "user",
              content: `Asignatura: ${task.subject}. Tipo: ${task.taskType}. Tarea: ${task.title}. Tiempo estimado: ${task.estimatedMinutes ?? 30} min.`,
            },
          ],
        });
        const raw = completion.choices[0]?.message?.content;
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed?.steps) && parsed.steps.length >= 3) {
            steps = parsed.steps
              .slice(0, 6)
              .map((s: unknown) => ({ text: String(s).trim().slice(0, 220), done: false }))
              .filter((s: { text: string }) => s.text.length > 0);
            source = "ai";
          }
        }
      }
    } catch (err) {
      console.warn("[secondary] AI step breakdown fallback used:", (err as Error)?.message);
    }

    const [updated] = await db
      .update(secondaryTasks)
      .set({ stepsJson: steps, updatedAt: new Date() })
      .where(eq(secondaryTasks.id, task.id))
      .returning();

    return res.json({ task: updated, source });
  });

  // GET /api/secondary/exercises
  app.get("/api/secondary/exercises", async (req: Request, res: Response) => {
    const userId = getSessionUserId(req);
    if (!userId) return res.status(401).json({ message: "No autenticado." });

    const profile = await getProfileByUserId(userId);
    if (!profile) return res.status(403).json({ message: "Perfil requerido." });

    const reqStudentId = req.query.studentProfileId ? Number(req.query.studentProfileId) : undefined;
    const studentProfileId = await resolveAuthorizedStudentProfileId(profile, reqStudentId);
    if (!studentProfileId) return res.json({ sessions: [] });

    const sessions = await db
      .select()
      .from(secondaryExerciseSessions)
      .where(eq(secondaryExerciseSessions.studentProfileId, studentProfileId))
      .orderBy(desc(secondaryExerciseSessions.completedAt))
      .limit(50);

    // Privacy boundary: guardians see aggregate completion metadata, NOT private self-knowledge free-text reflections
    const sanitized =
      profile.profileRole === "guardian"
        ? sessions.map((s) => ({
            ...s,
            responsesJson: s.blockType === "self_knowledge" ? { privateToStudent: true } : s.responsesJson,
          }))
        : sessions;

    return res.json({ sessions: sanitized });
  });

  // POST /api/secondary/exercises
  const createExerciseSchema = z.object({
    blockType: z.enum([
      "organization",
      "synthesis",
      "review_checklist",
      "time_management",
      "self_knowledge",
    ]),
    title: z.string().trim().min(1).max(160),
    responsesJson: z.record(z.unknown()).default({}),
  });

  app.post("/api/secondary/exercises", async (req: Request, res: Response) => {
    const userId = getSessionUserId(req);
    if (!userId) return res.status(401).json({ message: "No autenticado." });

    const profile = await getProfileByUserId(userId);
    if (!profile || profile.profileRole !== "student") {
      return res.status(403).json({ message: "Solo el estudiante puede guardar sus ejercicios." });
    }

    const parsed = createExerciseSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: "Datos del ejercicio inválidos." });

    const [created] = await db
      .insert(secondaryExerciseSessions)
      .values({
        studentProfileId: profile.id,
        blockType: parsed.data.blockType,
        title: parsed.data.title,
        responsesJson: parsed.data.responsesJson,
      })
      .returning();

    return res.status(201).json({ session: created });
  });

  // GET /api/secondary/observations
  app.get("/api/secondary/observations", async (req: Request, res: Response) => {
    const userId = getSessionUserId(req);
    if (!userId) return res.status(401).json({ message: "No autenticado." });

    const profile = await getProfileByUserId(userId);
    if (!profile) return res.status(403).json({ message: "Perfil requerido." });

    const reqStudentId = req.query.studentProfileId ? Number(req.query.studentProfileId) : undefined;
    const studentProfileId = await resolveAuthorizedStudentProfileId(profile, reqStudentId);
    if (!studentProfileId) return res.json({ observations: [] });

    const observations = await db
      .select()
      .from(secondaryWeeklyObservations)
      .where(eq(secondaryWeeklyObservations.studentProfileId, studentProfileId))
      .orderBy(desc(secondaryWeeklyObservations.weekStartDate))
      .limit(24);

    return res.json({ observations });
  });

  // POST /api/secondary/observations (Guardian weekly 10-variable observation)
  const variablesShape = Object.fromEntries(
    OBSERVATION_VARIABLES.map((v) => [v, z.enum(OBSERVATION_SCALE)]),
  ) as unknown as Record<(typeof OBSERVATION_VARIABLES)[number], z.ZodEnum<[ObservationValue, ...ObservationValue[]]>>;

  const createObservationSchema = z.object({
    studentProfileId: z.number().int().positive(),
    weekStartDate: z.string().trim().min(8).max(20),
    variablesJson: z.object(variablesShape),
    notes: z.string().trim().max(1200).optional().default(""),
  });

  app.post("/api/secondary/observations", async (req: Request, res: Response) => {
    const userId = getSessionUserId(req);
    if (!userId) return res.status(401).json({ message: "No autenticado." });

    const profile = await getProfileByUserId(userId);
    if (!profile || profile.profileRole !== "guardian") {
      return res.status(403).json({ message: "Solo un padre, madre o tutor autorizado puede registrar observaciones familiares." });
    }

    const parsed = createObservationSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Completa las 10 variables de observación semanal." });
    }

    const authorizedStudentId = await resolveAuthorizedStudentProfileId(
      profile,
      parsed.data.studentProfileId,
    );
    if (!authorizedStudentId) {
      return res.status(403).json({ message: "No tienes un vínculo activo con este estudiante." });
    }

    const [created] = await db
      .insert(secondaryWeeklyObservations)
      .values({
        studentProfileId: authorizedStudentId,
        guardianProfileId: profile.id,
        weekStartDate: parsed.data.weekStartDate,
        variablesJson: parsed.data.variablesJson,
        notes: parsed.data.notes,
      })
      .returning();

    await logAudit(userId, "weekly_observation_recorded", authorizedStudentId, {
      weekStartDate: parsed.data.weekStartDate,
    });

    return res.status(201).json({ observation: created });
  });

  // GET /api/secondary/evolution (Basic evolution panel — trends only, never diagnostic)
  app.get("/api/secondary/evolution", async (req: Request, res: Response) => {
    const userId = getSessionUserId(req);
    if (!userId) return res.status(401).json({ message: "No autenticado." });

    const profile = await getProfileByUserId(userId);
    if (!profile) return res.status(403).json({ message: "Perfil requerido." });

    const reqStudentId = req.query.studentProfileId ? Number(req.query.studentProfileId) : undefined;
    const studentProfileId = await resolveAuthorizedStudentProfileId(profile, reqStudentId);
    if (!studentProfileId) {
      return res.json({
        hasEnoughData: false,
        tasksSummary: { total: 0, done: 0, inProgress: 0, pending: 0 },
        exercisesByBlock: {},
        weeklyTrend: [],
      });
    }

    const [tasks, sessions, observations] = await Promise.all([
      db.select().from(secondaryTasks).where(eq(secondaryTasks.studentProfileId, studentProfileId)),
      db
        .select()
        .from(secondaryExerciseSessions)
        .where(eq(secondaryExerciseSessions.studentProfileId, studentProfileId)),
      db
        .select()
        .from(secondaryWeeklyObservations)
        .where(eq(secondaryWeeklyObservations.studentProfileId, studentProfileId))
        .orderBy(secondaryWeeklyObservations.weekStartDate),
    ]);

    const tasksSummary = {
      total: tasks.length,
      done: tasks.filter((t) => t.status === "done").length,
      inProgress: tasks.filter((t) => t.status === "in_progress").length,
      pending: tasks.filter((t) => t.status === "pending").length,
    };

    const exercisesByBlock: Record<string, number> = {
      organization: 0,
      synthesis: 0,
      review_checklist: 0,
      time_management: 0,
      self_knowledge: 0,
    };
    for (const s of sessions) {
      exercisesByBlock[s.blockType] = (exercisesByBlock[s.blockType] ?? 0) + 1;
    }

    const scoreMap: Record<ObservationValue, number | null> = {
      bien: 3,
      necesita_ayuda: 2,
      presenta_dificultades: 1,
      no_observado: null,
    };

    const weeklyTrend = observations.map((obs) => {
      const vals = Object.values(obs.variablesJson || {})
        .map((v) => scoreMap[v])
        .filter((n): n is number => n !== null);
      const avg = vals.length > 0 ? Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2)) : 0;
      const difficulties = Object.values(obs.variablesJson || {}).filter(
        (v) => v === "presenta_dificultades",
      ).length;
      return {
        week: obs.weekStartDate,
        averageScore: avg, // 1..3 scale (non-diagnostic trend)
        difficultiesCount: difficulties,
      };
    });

    return res.json({
      hasEnoughData: observations.length >= 2 || sessions.length >= 3,
      tasksSummary,
      exercisesByBlock,
      weeklyTrend,
    });
  });

  // GET /api/secondary/export (RGPD data portability for own profile)
  app.get("/api/secondary/export", async (req: Request, res: Response) => {
    const userId = getSessionUserId(req);
    if (!userId) return res.status(401).json({ message: "No autenticado." });

    const profile = await getProfileByUserId(userId);
    if (!profile) return res.status(404).json({ message: "No hay perfil en NUXA SECONDARY." });

    const [tasks, exercises, observations, relationships] = await Promise.all([
      profile.profileRole === "student"
        ? db.select().from(secondaryTasks).where(eq(secondaryTasks.studentProfileId, profile.id))
        : Promise.resolve([]),
      profile.profileRole === "student"
        ? db
            .select()
            .from(secondaryExerciseSessions)
            .where(eq(secondaryExerciseSessions.studentProfileId, profile.id))
        : Promise.resolve([]),
      profile.profileRole === "guardian"
        ? db
            .select()
            .from(secondaryWeeklyObservations)
            .where(eq(secondaryWeeklyObservations.guardianProfileId, profile.id))
        : db
            .select()
            .from(secondaryWeeklyObservations)
            .where(eq(secondaryWeeklyObservations.studentProfileId, profile.id)),
      profile.profileRole === "student"
        ? db
            .select()
            .from(secondaryFamilyRelationships)
            .where(eq(secondaryFamilyRelationships.studentProfileId, profile.id))
        : db
            .select()
            .from(secondaryFamilyRelationships)
            .where(eq(secondaryFamilyRelationships.guardianProfileId, profile.id)),
    ]);

    await logAudit(userId, "rgpd_data_exported", profile.id);
    return res.json({
      exportedAt: new Date().toISOString(),
      notice: "Exportación RGPD de datos de NUXA SECONDARY (finalidad educativa no diagnóstica).",
      profile,
      relationships,
      tasks,
      exercises,
      observations,
    });
  });

  // DELETE /api/secondary/profile (RGPD erasure of own secondary profile & records)
  app.delete("/api/secondary/profile", async (req: Request, res: Response) => {
    const userId = getSessionUserId(req);
    if (!userId) return res.status(401).json({ message: "No autenticado." });

    const profile = await getProfileByUserId(userId);
    if (!profile) return res.status(404).json({ message: "No hay perfil que eliminar." });

    await logAudit(userId, "rgpd_profile_deleted", profile.id, { profileRole: profile.profileRole });
    await db.delete(secondaryProfiles).where(eq(secondaryProfiles.id, profile.id));
    return res.json({ ok: true });
  });
}
