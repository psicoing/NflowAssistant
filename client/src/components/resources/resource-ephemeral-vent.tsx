import { useState } from "react";
import { ArrowLeft, Feather, MessageCircle, RotateCcw, Shield, Sparkles } from "lucide-react";
import { Link } from "wouter";
import "./novel-tools.css";

const starterPrompts = [
  "Lo que hoy me pesa es...",
  "Ojalá pudiera decirle que...",
  "Ahora mismo me frustra...",
  "Solo necesito soltar...",
];

export function ResourceEphemeralVent({ onBack }: { onBack: () => void }) {
  const [text, setText] = useState("");
  const [dissolving, setDissolving] = useState(false);
  const [released, setReleased] = useState(false);

  const handleRelease = () => {
    if (!text.trim() || dissolving) return;
    setDissolving(true);
    window.setTimeout(() => {
      setText("");
      setDissolving(false);
      setReleased(true);
    }, 850);
  };

  const handleReset = () => {
    setText("");
    setReleased(false);
    setDissolving(false);
  };

  const applyPrompt = (prompt: string) => {
    setText((prev) => (prev.trim() ? `${prev.trim()}\n${prompt} ` : `${prompt} `));
  };

  return (
    <main className="nuxa-tool-main">
      <button className="nt-back" type="button" onClick={onBack} data-testid="button-back-to-main">
        <ArrowLeft size={18} />
        Volver a recursos
      </button>

      <div className="nt-heading">
        <p className="nt-eyebrow">ESPACIO EFÍMERO</p>
        <h1>
          Desahogo <em>que desaparece</em>
        </h1>
        <p>
          Escribe sin filtro lo que te ronda la cabeza. Al pulsar soltar, el texto se borra de la pantalla para siempre.
        </p>
      </div>

      <section className="nt-surface" aria-label="Pizarra de desahogo efímero">
        {!released ? (
          <>
            <div className="nt-privacy-pill">
              <Shield size={14} aria-hidden="true" />
              No se guarda en ningún servidor ni en tu navegador
            </div>

            <div className="nt-prompts" aria-label="Frases opcionales para empezar">
              {starterPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  className="nt-chip"
                  onClick={() => applyPrompt(prompt)}
                >
                  {prompt}
                </button>
              ))}
            </div>

            <textarea
              className={`nt-textarea ${dissolving ? "is-dissolving" : ""}`}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Escribe aquí todo lo que necesitas sacar fuera, tal como te salga..."
              aria-label="Espacio para desahogarte"
              disabled={dissolving}
              data-testid="textarea-ephemeral-vent"
            />

            <div className="nt-actions-row">
              <span className="nt-variant-hint">
                {text.trim().length > 0
                  ? `${text.trim().length} caracteres listos para soltar`
                  : "Nadie leerá esto. Es solo para ti."}
              </span>
              <button
                type="button"
                className="nt-btn-primary"
                onClick={handleRelease}
                disabled={!text.trim() || dissolving}
                data-testid="button-release-vent"
              >
                <Feather size={17} aria-hidden="true" />
                {dissolving ? "Soltando..." : "Soltar y borrar"}
              </button>
            </div>
          </>
        ) : (
          <div className="nt-released-box" role="status">
            <div className="nt-released-icon">
              <Sparkles size={26} aria-hidden="true" />
            </div>
            <h2>Ya no está aquí</h2>
            <p>
              Tus palabras han desaparecido por completo. A veces basta con sacar algo fuera para respirar un poco más ligero.
            </p>
            <div className="nt-released-actions">
              <button type="button" className="nt-btn-secondary" onClick={handleReset} data-testid="button-vent-again">
                <RotateCcw size={16} aria-hidden="true" />
                Escribir otra vez
              </button>
              <Link href="/chat" className="nt-btn-primary" data-testid="link-vent-to-chat">
                <MessageCircle size={16} aria-hidden="true" />
                Ordenarlo en calma con NUXA
              </Link>
            </div>
          </div>
        )}
      </section>

      <p className="nt-footer-note">NUXA · Un espacio de descarga inmediata, no una consulta clínica.</p>
    </main>
  );
}
