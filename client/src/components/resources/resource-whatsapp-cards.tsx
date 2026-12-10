import { useState } from "react";
import { ArrowLeft, Check, Copy, Download, Send, Share2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import "./novel-tools.css";

type CardTemplate = {
  id: string;
  tag: string;
  message: string;
};

type CardTheme = {
  id: string;
  name: string;
  bg: string;
  text: string;
  pillBg: string;
  pillText: string;
  accent: string;
};

const cardTemplates: CardTemplate[] = [
  {
    id: "bateria-social",
    tag: "Poca batería social",
    message:
      "Hoy tengo poca batería social. No pasa nada contigo, solo necesito unas horas de calma y luego hablamos.",
  },
  {
    id: "dia-saturado",
    tag: "Día saturado",
    message:
      "Hoy voy al límite y tengo la cabeza llena. Cuando termine y respire un poco te escribo con calma.",
  },
  {
    id: "solo-escucha",
    tag: "Solo escucha",
    message:
      "Hoy solo necesito contarte cómo me siento y sentirme escuchado/a, sin buscar soluciones todavía. ¿Tienes un momento?",
  },
  {
    id: "recargando",
    tag: "Recargando energía",
    message:
      "Hoy me estoy cuidando y bajando el ritmo. Gracias por entender que tarde un poco más en responder.",
  },
  {
    id: "dia-cuesta-arriba",
    tag: "Día cuesta arriba",
    message:
      "Hoy no es mi mejor día y me cuesta explicar por qué. Agradezco tu paciencia y saber que estás ahí.",
  },
  {
    id: "pausa-conversacion",
    tag: "Pausa con calma",
    message:
      "Me importa mucho nuestra conversación, pero ahora estoy saturado/a. ¿Podemos retomarla más tarde con calma?",
  },
];

const cardThemes: CardTheme[] = [
  {
    id: "bosque",
    name: "Bosque NUXA",
    bg: "#183a32",
    text: "#f4f6ef",
    pillBg: "rgba(216, 236, 222, 0.16)",
    pillText: "#d8ecde",
    accent: "#9ec8b2",
  },
  {
    id: "crema",
    name: "Crema serena",
    bg: "#f6f4ec",
    text: "#183a32",
    pillBg: "#e3eee6",
    pillText: "#1f5c4c",
    accent: "#4c8069",
  },
  {
    id: "noche",
    name: "Noche tranquila",
    bg: "#111827",
    text: "#f9fafb",
    pillBg: "rgba(52, 211, 153, 0.16)",
    pillText: "#6ee7b7",
    accent: "#34d399",
  },
  {
    id: "arena",
    name: "Arena cálida",
    bg: "#efe7d8",
    text: "#2c342b",
    pillBg: "rgba(44, 52, 43, 0.1)",
    pillText: "#2c342b",
    accent: "#6e7b63",
  },
];

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split("\n");
  const lines: string[] = [];
  for (const paragraph of paragraphs) {
    const words = paragraph.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push("");
      continue;
    }
    let currentLine = words[0];
    for (let i = 1; i < words.length; i++) {
      const testLine = `${currentLine} ${words[i]}`;
      if (ctx.measureText(testLine).width <= maxWidth) {
        currentLine = testLine;
      } else {
        lines.push(currentLine);
        currentLine = words[i];
      }
    }
    lines.push(currentLine);
  }
  return lines;
}

function renderCardToBlob(
  tag: string,
  message: string,
  signature: string,
  theme: CardTheme
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const size = 1080;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      reject(new Error("Canvas no disponible"));
      return;
    }

    // Background
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, size, size);

    // Subtle decorative corner circle
    ctx.save();
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = theme.accent;
    ctx.beginPath();
    ctx.arc(size - 90, 110, 260, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const pad = 96;

    // Tag pill
    const tagText = tag.toUpperCase();
    ctx.font = '700 24px "DM Sans", system-ui, sans-serif';
    const tagMetrics = ctx.measureText(tagText);
    const pillW = tagMetrics.width + 52;
    const pillH = 54;
    ctx.fillStyle = theme.pillBg;
    ctx.beginPath();
    ctx.roundRect(pad, pad, pillW, pillH, 999);
    ctx.fill();

    ctx.fillStyle = theme.pillText;
    ctx.textBaseline = "middle";
    ctx.fillText(tagText, pad + 26, pad + pillH / 2 + 1);

    // Main message
    ctx.fillStyle = theme.text;
    ctx.font = '400 54px Georgia, "Times New Roman", serif';
    ctx.textBaseline = "top";
    const lines = wrapCanvasText(ctx, message.trim() || "Hoy necesito un momento de calma.", size - pad * 2);
    const lineHeight = 74;
    const totalHeight = lines.length * lineHeight;
    let startY = Math.max(220, (size - totalHeight) / 2 - 24);

    for (const line of lines.slice(0, 9)) {
      ctx.fillText(line, pad, startY);
      startY += lineHeight;
    }

    // Optional signature
    if (signature.trim()) {
      ctx.font = '600 32px "DM Sans", system-ui, sans-serif';
      ctx.globalAlpha = 0.85;
      ctx.fillText(`— ${signature.trim()}`, pad, Math.min(startY + 24, size - 190));
      ctx.globalAlpha = 1;
    }

    // Footer divider & discreet NUXA branding
    const footY = size - 122;
    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.strokeStyle = theme.text;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pad, footY);
    ctx.lineTo(size - pad, footY);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = 0.72;
    ctx.fillStyle = theme.text;
    ctx.font = '600 24px "DM Sans", system-ui, sans-serif';
    ctx.fillText("Cómo estoy hoy", pad, footY + 28);
    const brand = "nuxa.life · Bienestar emocional";
    const brandW = ctx.measureText(brand).width;
    ctx.fillText(brand, size - pad - brandW, footY + 28);
    ctx.restore();

    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("No se pudo generar la imagen"));
    }, "image/png");
  });
}

export function ResourceWhatsAppCards({ onBack }: { onBack: () => void }) {
  const { toast } = useToast();
  const [selectedTemplate, setSelectedTemplate] = useState<CardTemplate>(cardTemplates[0]);
  const [message, setMessage] = useState(cardTemplates[0].message);
  const [signature, setSignature] = useState("");
  const [theme, setTheme] = useState<CardTheme>(cardThemes[0]);
  const [sharing, setSharing] = useState(false);
  const [copied, setCopied] = useState(false);

  const selectTemplate = (tpl: CardTemplate) => {
    setSelectedTemplate(tpl);
    setMessage(tpl.message);
  };

  const fullTextMessage = `${message.trim()}${signature.trim() ? `\n— ${signature.trim()}` : ""}`;

  const handleDownloadPng = async () => {
    try {
      const blob = await renderCardToBlob(selectedTemplate.tag, message, signature, theme);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `como-estoy-hoy-${selectedTemplate.id}-nuxa.png`;
      link.click();
      URL.revokeObjectURL(url);
      toast({
        title: "Tarjeta descargada",
        description: "Ya puedes enviarla por WhatsApp o cualquier otra app.",
      });
    } catch {
      toast({
        title: "No se pudo descargar",
        description: "Inténtalo de nuevo o comparte el mensaje en texto.",
        variant: "destructive",
      });
    }
  };

  const handleShareImage = async () => {
    setSharing(true);
    try {
      const blob = await renderCardToBlob(selectedTemplate.tag, message, signature, theme);
      const file = new File([blob], `como-estoy-hoy-${selectedTemplate.id}.png`, {
        type: "image/png",
      });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: selectedTemplate.tag,
          text: fullTextMessage,
        });
      } else {
        await handleDownloadPng();
      }
    } catch (err: any) {
      if (err?.name !== "AbortError") {
        await handleDownloadPng();
      }
    } finally {
      setSharing(false);
    }
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(fullTextMessage);
      setCopied(true);
      toast({ title: "Mensaje copiado", description: "Listo para pegarlo en WhatsApp." });
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({
        title: "No se pudo copiar",
        description: "Selecciona el texto y cópialo manualmente.",
        variant: "destructive",
      });
    }
  };

  const whatsappDirectUrl = `https://wa.me/?text=${encodeURIComponent(fullTextMessage)}`;

  return (
    <main className="nuxa-tool-main">
      <button className="nt-back" type="button" onClick={onBack} data-testid="button-back-to-main">
        <ArrowLeft size={18} />
        Volver a recursos
      </button>

      <div className="nt-heading">
        <p className="nt-eyebrow">COMPARTIR SIN EXPLICACIONES LARGAS</p>
        <h1>
          Tarjetas de <em>cómo estoy hoy</em>
        </h1>
        <p>
          Elige una tarjeta amable para avisar a tu entorno por WhatsApp cuando no te salen las palabras.
        </p>
      </div>

      <section className="nt-surface" aria-label="Creador de tarjetas para WhatsApp">
        <div className="nt-card-layout">
          <div>
            <span className="nt-label">1. Elige el mensaje</span>
            <div className="nt-prompts">
              {cardTemplates.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  className={`nt-chip ${selectedTemplate.id === tpl.id ? "is-active" : ""}`}
                  onClick={() => selectTemplate(tpl)}
                  aria-pressed={selectedTemplate.id === tpl.id}
                  data-testid={`wa-template-${tpl.id}`}
                >
                  {tpl.tag}
                </button>
              ))}
            </div>

            <label className="nt-label" htmlFor="nt-wa-message">
              2. Personaliza el texto si quieres
            </label>
            <textarea
              id="nt-wa-message"
              className="nt-textarea"
              style={{ minHeight: 120, marginBottom: 14 }}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={240}
              data-testid="textarea-wa-card"
            />

            <label className="nt-label" htmlFor="nt-wa-sign">
              3. Tu nombre o firma (opcional)
            </label>
            <input
              id="nt-wa-sign"
              className="nt-input"
              style={{ marginBottom: 16 }}
              type="text"
              value={signature}
              onChange={(e) => setSignature(e.target.value)}
              placeholder="Ej.: Marta"
              maxLength={40}
            />

            <span className="nt-label">4. Estilo de la tarjeta</span>
            <div className="nt-theme-row">
              {cardThemes.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`nt-theme-dot ${theme.id === t.id ? "is-active" : ""}`}
                  onClick={() => setTheme(t)}
                  aria-pressed={theme.id === t.id}
                >
                  <span className="nt-swatch" style={{ background: t.bg }} />
                  {t.name}
                </button>
              ))}
            </div>
          </div>

          <div className="nt-wa-preview-wrap">
            <div
              className="nt-wa-card"
              style={{ background: theme.bg, color: theme.text }}
              aria-label="Vista previa de la tarjeta"
            >
              <span
                className="nt-wa-card-tag"
                style={{ background: theme.pillBg, color: theme.pillText }}
              >
                {selectedTemplate.tag}
              </span>
              <div className="nt-wa-card-body">
                <p className="nt-wa-card-message">
                  {message.trim() || "Hoy necesito un momento de calma."}
                </p>
                {signature.trim() && <p className="nt-wa-card-sign">— {signature.trim()}</p>}
              </div>
              <div className="nt-wa-card-foot">
                <span>Cómo estoy hoy</span>
                <span>nuxa.life</span>
              </div>
            </div>

            <div className="nt-share-stack">
              <button
                type="button"
                className="nt-btn-whatsapp"
                onClick={handleShareImage}
                disabled={sharing}
                data-testid="button-share-wa-image"
              >
                <Share2 size={16} aria-hidden="true" />
                {sharing ? "Preparando imagen..." : "Enviar imagen por WhatsApp / Compartir"}
              </button>

              <a
                href={whatsappDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="nt-btn-primary"
                data-testid="link-send-wa-text"
              >
                <Send size={16} aria-hidden="true" />
                Enviar texto directo a WhatsApp
              </a>

              <div className="nt-variant-actions">
                <button
                  type="button"
                  className="nt-btn-secondary"
                  style={{ flex: 1 }}
                  onClick={handleDownloadPng}
                  data-testid="button-download-wa-card"
                >
                  <Download size={15} aria-hidden="true" />
                  Descargar PNG
                </button>
                <button
                  type="button"
                  className="nt-btn-secondary"
                  style={{ flex: 1 }}
                  onClick={handleCopyText}
                  data-testid="button-copy-wa-text"
                >
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                  {copied ? "Copiado" : "Copiar texto"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <p className="nt-footer-note">
        NUXA · La tarjeta se genera en tu dispositivo; no guardamos lo que escribes.
      </p>
    </main>
  );
}
