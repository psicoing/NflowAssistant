import { useEffect, useState } from "react";
import { ArrowLeft, Check, CircleHelp, Pause, Play, RotateCcw, ShieldCheck } from "lucide-react";
import "./_breathing.css";

type Technique = "4-7-8" | "box" | "coherence";
type Phase = "inhale" | "hold" | "exhale" | "holdAfter";
type PhaseStep = { phase: Phase; seconds: number; label: string };
const patterns: Record<Technique, { name: string; description: string; steps: PhaseStep[] }> = {
  "4-7-8": {
    name: "4-7-8", description: "Inhala 4 · mantén 7 · exhala 8 segundos.",
    steps: [{ phase: "inhale", seconds: 4, label: "Inhala" }, { phase: "hold", seconds: 7, label: "Mantén" }, { phase: "exhale", seconds: 8, label: "Exhala" }],
  },
  box: {
    name: "Cuadrada", description: "Inhala 4 · mantén 4 · exhala 4 · mantén 4 segundos.",
    steps: [{ phase: "inhale", seconds: 4, label: "Inhala" }, { phase: "hold", seconds: 4, label: "Mantén" }, { phase: "exhale", seconds: 4, label: "Exhala" }, { phase: "holdAfter", seconds: 4, label: "Pausa" }],
  },
  coherence: {
    name: "Coherencia 5/5", description: "Inhala 5 · exhala 5 segundos, sin pausas.",
    steps: [{ phase: "inhale", seconds: 5, label: "Inhala" }, { phase: "exhale", seconds: 5, label: "Exhala" }],
  },
};

type BreathingProps = { onBack?: () => void };
export function Breathing({ onBack }: BreathingProps) {
  const [technique, setTechnique] = useState<Technique>("4-7-8");
  const [running, setRunning] = useState(false);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [remaining, setRemaining] = useState(patterns["4-7-8"].steps[0].seconds);
  const [cycle, setCycle] = useState(1);
  const steps = patterns[technique].steps;
  const current = steps[phaseIndex];

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => {
      if (remaining > 1) {
        setRemaining((value) => value - 1);
      } else {
        const nextIndex = (phaseIndex + 1) % steps.length;
        setPhaseIndex(nextIndex);
        setRemaining(steps[nextIndex].seconds);
        if (nextIndex === 0) setCycle((value) => value + 1);
      }
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [running, remaining, phaseIndex, steps]);

  const reset = () => {
    setRunning(false);
    setPhaseIndex(0);
    setRemaining(steps[0].seconds);
    setCycle(1);
  };
  const chooseTechnique = (next: Technique) => {
    setTechnique(next);
    setRunning(false);
    setPhaseIndex(0);
    setRemaining(patterns[next].steps[0].seconds);
    setCycle(1);
  };
  const returnToCatalog = () => {
    if (onBack) onBack();
    else window.location.assign("/__mockup/preview/free-resources/Proposal");
  };
  const toggle = () => {
    if (!running && cycle === 1 && phaseIndex === 0 && remaining === steps[0].seconds) setCycle(1);
    setRunning((value) => !value);
  };

  return (
    <div className="nuxa-breathing">
      <header className="nb-topbar">
        <button className="nb-back" type="button" onClick={returnToCatalog}><ArrowLeft size={18} /><span>Volver al catálogo</span></button>
        <div className="nb-brand"><span className="nb-brand-mark">n</span> NUXA</div>
        <button className="nb-help" type="button" onClick={() => document.getElementById("nb-safety")?.scrollIntoView({ behavior: "smooth", block: "center" })} aria-label="Leer indicaciones de cuidado"><CircleHelp size={19} /></button>
      </header>
      <main className="nb-main">
        <div className="nb-heading">
          <p className="nb-eyebrow">UNA PAUSA CONTIGO</p>
          <h1>Respiración <em>guiada</em></h1>
          <p>Encuentra un ritmo cómodo. No hay que hacerlo perfecto.</p>
        </div>
        <section className="nb-practice" aria-label="Ejercicio de respiración">
          <div className="nb-techniques" role="group" aria-label="Elegir técnica de respiración">
            {(Object.keys(patterns) as Technique[]).map((key) => (
              <button type="button" key={key} className={`nb-technique ${technique === key ? "is-active" : ""}`}
                aria-pressed={technique === key} onClick={() => chooseTechnique(key)}>
                <span>{patterns[key].name}</span>
                <small>{key === "4-7-8" ? "Para una pausa" : key === "box" ? "Ritmo en cuatro" : "Ritmo constante"}</small>
              </button>
            ))}
          </div>
          <p className="nb-pattern">{patterns[technique].description}</p>
          <div className="nb-breath-stage" aria-live="polite" aria-atomic="true">
            <div className={`nb-orbit ${running ? `is-${current.phase}` : ""}`}>
              <span className="nb-orbit-ring nb-ring-one" /><span className="nb-orbit-ring nb-ring-two" />
              <div className="nb-breath-core">
                <span className="nb-phase">{running ? current.label : "A tu ritmo"}</span>
                <strong>{running ? remaining : "—"}</strong>
                <span className="nb-cycle">{running ? `Ciclo ${cycle}` : "Cuando quieras"}</span>
              </div>
            </div>
            <p className="nb-stage-caption">{running ? "Sigue la indicación con suavidad" : "Pulsa comenzar cuando estés listo"}</p>
          </div>
          <div className="nb-controls">
            <button className="nb-primary-control" type="button" onClick={toggle} aria-label={running ? "Pausar ejercicio" : "Comenzar ejercicio"}>
              {running ? <><Pause size={18} /> Pausar</> : <><Play size={18} /> Comenzar</>}
            </button>
            <button className="nb-reset-control" type="button" onClick={reset}><RotateCcw size={17} /><span>Reiniciar</span></button>
          </div>
          <p className="nb-local-note"><ShieldCheck size={15} /> Sin audio ni datos guardados</p>
        </section>
        <aside className="nb-safety" id="nb-safety">
          <span className="nb-safety-mark"><Check size={17} /></span>
          <div><strong>Que se sienta cómodo</strong><p>Respira con suavidad y sin forzar. No necesitas retener el aire; si una pausa te incomoda, respira con naturalidad. Detente si notas mareo.</p></div>
        </aside>
        <footer className="nb-footer"><span>NUXA · Un recurso de bienestar, no una consulta clínica.</span><span>Propuesta visual · sin guardar datos</span></footer>
      </main>
    </div>
  );
}

export default Breathing;
