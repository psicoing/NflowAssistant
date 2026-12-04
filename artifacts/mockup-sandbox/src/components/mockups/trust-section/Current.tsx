import { Compass, Bot, ShieldCheck, FileText } from "lucide-react";
import "./_group.css";

export function Current() {
  const setIsPdfOpen = (_open: boolean) => {};
  return (
    <div className="trust-preview min-h-screen bg-[#080c0e] py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* NUXA vs ChatGPT Badge */}
        <div className="flex justify-center items-center mb-6">
          <div className="flex max-w-full items-center gap-3 rounded-2xl border border-[#cbded6] bg-[#eaf1eb] px-4 py-3 sm:gap-4 sm:px-6 sm:py-4">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-[#174f50] text-[#d6e69a] sm:h-12 sm:w-12">
              <Compass className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div className="text-center">
              <p className="text-sm font-semibold text-[#234844] sm:text-base">NUXA entiende contextos.</p>
              <p className="text-sm font-semibold text-[#55776a] sm:text-base">ChatGPT responde.</p>
            </div>
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-[#dce8dc] text-[#47736a] sm:h-12 sm:w-12">
              <Bot className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
          </div>
        </div>
        {/* Privacy Notice */}
        <div className="mx-auto mb-6 max-w-lg rounded-xl border border-[#cbded6] bg-[#f3f6ef] p-3">
          <div className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 h-5 w-5 flex-shrink-0 text-[#55776a]" />
            <div className="text-left text-xs leading-relaxed text-[#526b68]">
              <span className="font-semibold text-[#234844]">100% Confidencial.</span> Email solo para pago. Sin confirmaciones ni recuperaciones.
              Excepción: usuarios Shopify reciben email de acceso (seguridad extra). <span className="font-semibold">Confidencial total, todo entre tú y NUXA.</span>
            </div>
          </div>
        </div>
        {/* Banner Departamento de Salud */}
        <div className="mb-8 max-w-3xl mx-auto">
          <button
            onClick={() => setIsPdfOpen(true)}
            className="group w-full rounded-2xl border border-[#cbded6] bg-[#eaf1eb] p-4 transition-colors hover:bg-[#e1ebe3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#557d65] motion-reduce:transition-none"
            data-testid="button-departamento-salud"
          >
            <div className="flex items-center justify-center gap-4">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-[#174f50] text-[#d6e69a]">
                <FileText className="h-5 w-5" />
              </div>
              <div className="text-left flex-1">
                <p className="mb-0.5 text-sm font-semibold text-[#234844]">
                  Esta app recibió del Departamento de Salud de Catalunya - España una nota informativa de calidad
                </p>
                <p className="text-xs italic text-[#647b75]">
                  This app received a quality informative note from the Health Department of Catalonia - Spain
                </p>
              </div>
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-[#55776a] transition-transform group-hover:translate-x-1 motion-reduce:transform-none motion-reduce:transition-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
