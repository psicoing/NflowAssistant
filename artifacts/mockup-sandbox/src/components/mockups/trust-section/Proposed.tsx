import { useState } from "react";
import { Compass, Bot, ShieldCheck, FileText, X } from "lucide-react";
import "./_group.css";

export function Proposed() {
  const [isPdfOpen, setIsPdfOpen] = useState(false);

  return (
    <div className="trust-preview min-h-screen bg-[#080c0e] py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* One joined context, privacy and quality panel */}
        <div className="mb-8 overflow-hidden rounded-[1.4rem] border border-[#315b54] bg-[#102f2e] shadow-[0_18px_50px_-32px_rgba(12,35,32,0.8)]">
          <div className="grid divide-y divide-[#759587]/30 lg:grid-cols-[0.9fr_1.35fr_1.65fr] lg:divide-x lg:divide-y-0">
            <div className="flex items-center gap-3 px-5 py-5 sm:px-6 md:py-6">
              <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-[#d6e69a] text-[#173e3d]">
                <Compass className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold leading-snug text-[#f2f4e8] sm:text-base">NUXA entiende contextos.</p>
                <p className="mt-0.5 text-sm font-medium text-[#b6d18b] sm:text-base">ChatGPT responde.</p>
              </div>
              <Bot className="ml-auto h-5 w-5 flex-shrink-0 text-[#91afa0]" />
            </div>

            <div className="flex items-start gap-3 px-5 py-5 sm:px-6 md:py-6">
              <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-[#d6e69a]/10 text-[#d6e69a]">
                <ShieldCheck className="h-[18px] w-[18px]" />
              </div>
              <p className="text-left text-xs leading-[1.65] text-[#d1ded4] sm:text-[13px]">
                <span className="font-semibold text-[#f2f4e8]">100% Confidencial.</span> Email solo para pago. Sin confirmaciones ni recuperaciones.
                Excepción: usuarios Shopify reciben email de acceso (seguridad extra). <span className="font-semibold text-[#f2f4e8]">Confidencial total, todo entre tú y NUXA.</span>
              </p>
            </div>

            <button
              onClick={() => setIsPdfOpen(true)}
              className="group flex w-full items-center gap-3 px-5 py-5 text-left transition-colors hover:bg-[#18413d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#d6e69a] sm:px-6 md:py-6 motion-reduce:transition-none"
              data-testid="button-departamento-salud"
            >
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-[#d6e69a] text-[#173e3d]">
                <FileText className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold leading-snug text-[#f2f4e8]">
                  Esta app recibió del Departamento de Salud de Catalunya - España una nota informativa de calidad
                </p>
                <p className="mt-1 text-xs italic leading-relaxed text-[#b9cec1]">
                  This app received a quality informative note from the Health Department of Catalonia - Spain
                </p>
              </div>
              <svg aria-hidden="true" className="h-5 w-5 flex-shrink-0 text-[#d6e69a] transition-transform group-hover:translate-x-1 motion-reduce:transform-none motion-reduce:transition-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {isPdfOpen && (
        <dialog open className="fixed inset-0 z-50 m-auto w-[min(90vw,34rem)] rounded-2xl border border-[#315b54] bg-[#f3f6ef] p-0 text-[#173e3d] shadow-2xl">
          <div className="flex items-center gap-3 border-b border-[#cbded6] px-5 py-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#174f50] text-[#d6e69a]">
              <FileText className="h-5 w-5" />
            </div>
            <p className="flex-1 font-semibold">Nota Informativa - Departament de Salut</p>
            <button
              type="button"
              onClick={() => setIsPdfOpen(false)}
              aria-label="Cerrar"
              className="rounded-lg p-2 text-[#315b54] hover:bg-[#e1ebe3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#557d65]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="px-5 py-5 text-sm leading-relaxed text-[#526b68]">
            NFlow.Style <span aria-hidden="true">→</span> NUXA.life
          </p>
        </dialog>
      )}
    </div>
  );
}
