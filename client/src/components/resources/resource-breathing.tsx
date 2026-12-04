import { useEffect, useReducer } from "react";
import { ArrowLeft, Check, Pause, Play, RotateCcw, Shield } from "lucide-react";
import { breathingPatterns, breathingReducer, initialBreathingState, type BreathingTechnique } from "@/lib/resource-breathing";
import "./breathing.css";

export function ResourceBreathing({ onBack }: { onBack: () => void }) {
  const [state, dispatch] = useReducer(breathingReducer, undefined, () => initialBreathingState());
  const pattern = breathingPatterns[state.technique];
  const current = pattern.steps[state.phaseIndex];
  useEffect(() => {
    if (!state.running) return;
    const timer = window.setTimeout(() => dispatch({ type: "tick" }), 1000);
    return () => window.clearTimeout(timer);
  }, [state]);

  return (
    <main className="nuxa-breathing nb-main">
      <button className="nb-back" type="button" onClick={onBack} data-testid="button-back-to-main"><ArrowLeft size={18} />Volver a recursos</button>
      <div className="nb-heading"><p className="nb-eyebrow">UNA PAUSA CONTIGO</p><h1>Respiración <em>guiada</em></h1><p>Encuentra un ritmo cómodo. No hay que hacerlo perfecto.</p></div>
      <section className="nb-practice" aria-label="Ejercicio de respiración">
        <div className="nb-techniques" role="group" aria-label="Elegir técnica de respiración">
          {(Object.keys(breathingPatterns) as BreathingTechnique[]).map(key => (
            <button key={key} type="button" className={`nb-technique ${state.technique === key ? "is-active" : ""}`} aria-pressed={state.technique === key} onClick={() => dispatch({ type: "technique", technique: key })}>
              <span>{breathingPatterns[key].name}</span><small>{key === "4-7-8" ? "Para una pausa" : key === "box" ? "Ritmo en cuatro" : "Ritmo constante"}</small>
            </button>
          ))}
        </div>
        <p className="nb-pattern">{pattern.description}</p>
        <div className="nb-breath-stage">
          <div className={`nb-orbit ${state.started ? `is-${current.phase}` : ""}`}>
            <span className="nb-orbit-ring nb-ring-one" /><span className="nb-orbit-ring nb-ring-two" />
            <div className="nb-breath-core">
              <span className="nb-phase" role="status">{state.started ? `${current.label}${state.running ? "" : " · En pausa"}` : "A tu ritmo"}</span>
              <strong aria-hidden="true">{state.started ? state.remaining : "—"}</strong>
              <span className="nb-cycle">{state.started ? `Ciclo ${state.cycle}` : "Cuando quieras"}</span>
            </div>
          </div>
          <p className="nb-stage-caption">{state.running ? "Sigue la indicación con suavidad" : state.started ? "Continúa cuando quieras o reinicia" : "Pulsa comenzar cuando estés listo"}</p>
        </div>
        <div className="nb-controls">
          <button className="nb-primary-control" type="button" onClick={() => dispatch({ type: "toggle" })} data-testid="button-breathing-toggle">
            {state.running ? <><Pause size={18} />Pausar</> : <><Play size={18} />{state.started ? "Continuar" : "Comenzar"}</>}
          </button>
          <button className="nb-reset-control" type="button" onClick={() => dispatch({ type: "reset" })}><RotateCcw size={17} />Reiniciar</button>
        </div>
        <p className="nb-local-note"><Shield size={15} /> Sin audio ni datos guardados en este ejercicio</p>
      </section>
      <aside className="nb-safety"><Check size={20} aria-hidden="true" /><div><strong>Que se sienta cómodo</strong><p>Respira con suavidad y sin forzar. No necesitas retener el aire; si una pausa te incomoda, respira con naturalidad o elige Coherencia 5/5. Detente si notas mareo.</p></div></aside>
      <p className="nb-footer">NUXA · Un recurso de bienestar, no una consulta clínica.</p>
    </main>
  );
}
