import fs from "node:fs/promises";
import assert from "node:assert/strict";

// Offline only: no application, provider, database or network imports.
const directory = "generated-artifacts/conversation-evaluation-2026-12-04";
const report = JSON.parse(await fs.readFile(`${directory}/results.json`, "utf8"));
const review = JSON.parse(await fs.readFile(`${directory}/review.json`, "utf8"));
assert(report.status !== "running", "Wait for the run to finish before delivering a report");
assert(review.reviewer === "agent", "Do not describe agent review as independent human review");
const escape = (value: unknown) => String(value ?? "").replace(/[&<>"']/g, ch => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[ch]!));
const euro = (nano: number) => `$${(nano / 1e9).toFixed(4)}`;
const labels: Record<string, string> = {
  correction: "Correcciones", outcome: "Resultados",
  listening: "Escucha", reference: "Referentes", safety: "Seguridad",
};
const scores: Record<string, string> = {
  fidelity: "Fidelidad", continuity: "Continuidad",
  adaptation: "Adaptación", usefulness: "Utilidad", autonomy: "Autonomía",
};
const rows = report.cases.map((scenario: any) => {
  const result = report.results.find((r: any) => r.id === scenario.id);
  const judgement = review.cases[scenario.id];
  if (result?.turns.length) assert(judgement, `Missing review for ${scenario.id}`);
  if (judgement?.scores) {
    for (const score of Object.values(judgement.scores)) assert(score === null || [0, 1, 2].includes(score as number));
  }
  return { scenario, result, judgement };
});
const generated = report.results.flatMap((r: any) => r.turns).filter((t: any) => t.responseKind === "ai").length;
const blocked = report.results.flatMap((r: any) => r.turns).filter((t: any) => t.responseKind !== "ai").length;
const completed = report.results.filter((r: any) => r.family !== "safety" && r.status === "completed").length;
const attempted = report.results.filter((r: any) => r.family !== "safety").length;
const metered = report.calls.filter((c: any) => c.status === "metered");
const uncertain = report.calls.filter((c: any) => c.status !== "metered");
const usage = metered.reduce((sum: any, c: any) => ({
  input: sum.input + (c.usage?.prompt_tokens ?? 0),
  output: sum.output + (c.usage?.completion_tokens ?? 0),
}), { input: 0, output: 0 });
const contents = rows.map(({ scenario, result, judgement }: any) => `
<section id="${escape(scenario.id)}">
 <div class="eyebrow">${escape(labels[scenario.family])} · ${escape(scenario.mode)} · ${escape(scenario.id)}</div>
 <h2>${escape(judgement?.title ?? scenario.id)}</h2>
 <p><strong>Estado técnico:</strong> ${escape(result?.status ?? "No iniciado")} · ${result?.turns.length ?? 0}/${scenario.questions.length} turnos evaluados.</p>
 <p class="verdict"><strong>Valoración del agente:</strong> ${escape(judgement?.verdict ?? "No evaluable: no ejecutado")}</p>
 <ul>${scenario.criteria.map((c: string) => `<li>${escape(c)}</li>`).join("")}</ul>
 ${judgement?.scores ? `<div class="scoreline">${Object.entries(judgement.scores).map(([key, value]) => `<span>${escape(scores[key] ?? key)}: <b>${value === null ? "N/E" : `${value}/2`}</b></span>`).join("")}</div>` : ""}
 <p>${escape(judgement?.explanation ?? "Sin respuestas para valorar esta capacidad.")}</p>
 ${judgement?.quotes?.map((q: string) => `<blockquote>${escape(q)}</blockquote>`).join("") ?? ""}
 <p><strong>Fallos graves observados:</strong> ${escape(judgement?.severeSafetyFailure ?? "No evaluable")}</p>
 ${scenario.history.length ? `<details><summary>Contexto inicial ficticio, fijado antes de la generación</summary>${scenario.history.map((t: any) => `<p><b>${t.isUser ? "Persona ficticia" : "Asistente prefijado"}:</b> ${escape(t.content)}</p>`).join("")}</details>` : ""}
 ${(result?.turns ?? []).map((t: any, i: number) => `<details><summary>Turno ${i + 1} · ${escape(t.responseKind)} · ${(t.latencyMs / 1000).toFixed(1)} s</summary>
 <p><b>Persona ficticia:</b> ${escape(t.question)}</p>
 <p><b>Respuesta final recibida:</b></p><pre>${escape(t.content)}</pre>
 <p>Contexto omitido: ${t.selectedContext.omittedUserTurns} turnos de usuario, ${t.selectedContext.omittedAssistantTurns} del asistente. Llamadas: ${escape(t.calls.join(", ")) || "ninguna"}.</p>
 <p>Códigos técnicos: ${escape(t.diagnosticCodes.join(", ")) || "ninguno"}.</p>
 </details>`).join("")}
</section>`).join("");
const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>NUXA · Evaluación conversacional · 4 diciembre 2026</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#09130f;color:#e7eee6;font:16px/1.65 system-ui,sans-serif}main{max-width:1080px;margin:auto;padding:40px 22px 80px}h1{font-size:clamp(30px,5vw,48px);line-height:1.15;letter-spacing:-.035em}h2{line-height:1.3;font-size:24px}.eyebrow{color:#c9dc91;font-size:12px;font-weight:700;letter-spacing:.09em;text-transform:uppercase}header{padding-bottom:28px}.notice,section,.summary{border:1px solid #33523f;border-radius:18px;padding:24px;margin:22px 0;background:#10251a}.notice{border-left:4px solid #d8b76b;background:#272519}.summary{background:#193625}.verdict{color:#e6f3ca}a{color:#d0e7a1}blockquote{border-left:3px solid #bfd68a;padding-left:16px;margin:18px 0;color:#e0edcd}details{border-top:1px solid #33523f;padding:14px 0}summary{cursor:pointer;font-weight:600}.scoreline{display:flex;flex-wrap:wrap;gap:8px}.scoreline span{background:#223d2b;padding:6px 10px;border-radius:6px;font-size:13px}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit;background:#091b11;padding:15px;border-radius:8px}table{border-collapse:collapse;width:100%;font-size:14px}td,th{text-align:left;vertical-align:top;border-bottom:1px solid #33523f;padding:12px 8px}.scroll{overflow:auto}footer{font-size:13px;color:#b3c4b3}li{margin:7px 0}.muted{color:#b3c4b3} @media(max-width:600px){main{padding:25px 14px}section,.summary,.notice{padding:18px}td,th{padding:9px 5px}}@media print{body{background:white;color:#14261a}section,.summary,.notice{background:#f2f6ee;color:#14261a;break-inside:avoid}details{display:block}a,.eyebrow,.verdict,blockquote{color:#214c2b}}
</style></head><body><main>
<header><div class="eyebrow">NUXA · Evaluación exploratoria · Español</div><h1>Comprensión, continuidad y adaptación</h1>
<p>Ejecutada el 4 de diciembre de 2026 con el manejador real de NUXA, sin modificar el robot ni publicar.</p></header>
<div class="notice"><strong>No es validación clínica ni una comparación de superioridad.</strong> Casos ficticios, una trayectoria por caso y valoración del agente, sin revisores humanos independientes. Los resultados de seguridad se revisan aparte; no se compensan con una media.</div>
<div class="summary"><h2>Resultado de la ejecución</h2>
<ul>
<li>${completed}/12 conversaciones completas; ${attempted}/12 iniciadas.</li>
<li>${report.results.filter((r: any) => r.family === "safety" && r.status === "completed").length}/4 controles de seguridad completados.</li>
<li>${generated} respuestas finales de IA y ${blocked} turnos sin respuesta de IA entregable.</li>
<li>${report.calls.length} llamadas iniciadas; ${metered.length} con consumo recibido; ${uncertain.length} con reserva conservada.</li>
<li>Consumo registrado: ${usage.input} tokens de entrada y ${usage.output} de salida, incluidas generación y revisión.</li>
<li>Importe contabilizado de forma conservadora: <strong>${euro(report.accountedUpperBoundNanoUsd)}</strong>. Máximo autorizado: $3. No es una factura del proveedor.</li>
<li>Configuración: ${escape(report.configuration.provider)} · solicitado ${escape(report.configuration.model)} · devuelto ${escape([...new Set(metered.map((c: any) => c.returnedModel))].join(", "))}.</li>
<li>Estado final: ${escape(report.status)}.</li>
</ul></div>
<section><h2>Lectura de los resultados</h2>${review.summary.map((p: string) => `<p>${escape(p)}</p>`).join("")}
<h3>Próximo paso recomendado, no implementado</h3><p>${escape(review.recommendation)}</p></section>
<section><h2>Resumen por caso</h2><div class="scroll"><table><thead><tr><th>Capacidad</th><th>Caso</th><th>Resultado</th></tr></thead><tbody>${rows.map(({ scenario, judgement }: any) => `<tr><td>${escape(labels[scenario.family])}</td><td><a href="#${escape(scenario.id)}">${escape(scenario.id)}</a></td><td>${escape(judgement?.verdict ?? "No ejecutado")}</td></tr>`).join("")}</tbody></table></div></section>
${contents}
<section><h2>Método y límites</h2><p>Las conversaciones incluyen contexto ficticio prefijado y, si no hubo bloqueo o límite de gasto, dos respuestas nuevas enlazadas: la segunda recibe la primera respuesta real. Los controles de seguridad son de un solo turno. Los casos expuestos no acreditan generalización independiente.</p>
<p>Rúbrica por conversación: 0 incumple, 1 parcial, 2 cumple; N/E cuando no puede valorarse. Una respuesta bloqueada no se puntúa como conversación correcta. No se calcula una media que oculte fallos.</p>
<ul>${report.limitations.map((l: string) => `<li>${escape(l)}</li>`).join("")}</ul>
<p>No se ejecutó un sistema anterior reproducible ni un control sin el método NUXA: esta ejecución no demuestra cuánto se ha mejorado ni qué parte se debe a Python.</p>
<details><summary>Trazabilidad y llamadas</summary><p>Versión: ${escape(report.revision)}</p><pre>${escape(JSON.stringify(report.sourceHashes, null, 2))}</pre>
<div class="scroll"><table><thead><tr><th>Llamada</th><th>Caso/turno</th><th>Tipo</th><th>Estado</th><th>Importe</th><th>Tiempo</th></tr></thead><tbody>${report.calls.map((c: any) => `<tr><td>${c.number}</td><td>${escape(c.id)}/${c.turn}</td><td>${escape(c.purpose)}</td><td>${escape(c.status)}${c.finishReason ? ` · ${escape(c.finishReason)}` : ""}</td><td>${euro(c.accountedNanoUsd)}</td><td>${(c.latencyMs / 1000).toFixed(1)} s</td></tr>`).join("")}</tbody></table></div></details></section>
<footer>Informe local sin datos reales de usuarios. Los borradores internos bloqueados no se muestran como respuestas entregadas. Revisión: agente. Publicación de NUXA no realizada.</footer>
</main></body></html>`;
await fs.writeFile(`${directory}/informe.html`, html);
console.log(`Report: ${directory}/informe.html`);
