import { ArrowUpRight, Lightbulb, Route, Sparkles } from "lucide-react";
import Launcher from "./_Launcher";
import "./_group.css";

export default function Integrated() {
  return <section className="nuxa-game-preview px-4 py-8 sm:px-8 sm:py-12">
    <div className="mx-auto max-w-7xl overflow-hidden rounded-[28px] border border-[#a9c9b5] bg-[#ddebe2] p-2 shadow-[0_16px_45px_-30px_#173e2a70] sm:p-3">
      <div className="relative overflow-hidden rounded-[21px] bg-[#0b1913]">
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-52 h-[460px] w-[460px] rounded-full border border-[#547d55]/20 bg-[radial-gradient(circle,#254b32_0%,transparent_68%)]" />
        <header className="relative flex flex-col justify-between gap-4 border-b border-[#34503b] px-6 py-7 sm:flex-row sm:items-end sm:px-8">
          <div className="max-w-xl">
            <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a1ddb1]"><Sparkles size={13} aria-hidden="true" /> Una pausa opcional</p>
            <h2 className="mt-3 text-[27px] font-semibold leading-tight tracking-[-0.035em] text-[#f1f8ef] sm:text-[32px]">Un momento para jugar<span className="text-[#a6dbad]">.</span></h2>
            <p className="mt-2 max-w-md text-[13px] leading-6 text-[#bdd0c2]">Cambia de ritmo y traza tu camino. Un pequeño espacio para ti, también dentro de NUXA.</p>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-2 pb-1 text-[10px] font-medium text-[#c7d9c9]">
            {["Sin reloj","Sin competencia","Sin registro"].map(item=><span key={item} className="flex items-center gap-1.5"><span className="h-1 w-1 rounded-full bg-[#a6dbad]" />{item}</span>)}
          </div>
        </header>
        <div className="relative grid grid-cols-1 lg:grid-cols-[0.95fr_1fr_1.2fr]">
          <article className="relative flex flex-col justify-between gap-7 bg-[#152b1e] p-6 sm:p-8">
            <div className="flex items-center justify-between text-[#a6dbad]"><span className="text-[10px] font-semibold uppercase tracking-[0.16em]">01 / Tu pausa</span><ArrowUpRight size={17} aria-hidden="true" /></div>
            <div className="flex items-center gap-5">
              <div className="shrink-0 rounded-2xl border border-[#578463]/50 bg-[#203c2a] p-3 shadow-[0_6px_24px_#0002]"><Launcher /></div>
              <div><h3 className="text-lg font-semibold tracking-tight text-[#f1f8ef]">Traza tu camino</h3><p className="mt-2 text-xs leading-5 text-[#bdd0c2]">Toca el pequeño tablero<br />y juega a tu ritmo.</p></div>
            </div>
            <p className="border-t border-[#36553d] pt-4 text-[11px] text-[#a8c2ae]">Solo si te apetece. Tú eliges cuándo parar.</p>
          </article>
          <article className="border-t border-[#34503b] p-6 sm:p-8 lg:border-l lg:border-t-0">
            <div className="flex items-center justify-between text-[#a6dbad]"><span className="text-[10px] font-semibold uppercase tracking-[0.16em]">02 / El motivo</span><Lightbulb size={17} aria-hidden="true" /></div>
            <h3 className="mt-6 max-w-[220px] text-lg font-semibold leading-snug tracking-tight text-[#f1f8ef]">A veces, viene bien cambiar de ritmo.</h3>
            <p className="mt-3 text-[13px] leading-[1.8] text-[#bdd0c2]">Por eso incluimos un pequeño entretenimiento entre conversaciones. Una pausa sencilla, sin objetivos que cumplir.</p>
            <p className="mt-5 border-l-2 border-[#82bc91] pl-3 text-[11px] leading-5 text-[#a8c2ae]">No es una terapia ni forma parte del acompañamiento.</p>
          </article>
          <article className="border-t border-[#34503b] p-6 sm:p-8 lg:border-l lg:border-t-0">
            <div className="flex items-center justify-between text-[#a6dbad]"><span className="text-[10px] font-semibold uppercase tracking-[0.16em]">03 / Cómo se juega</span><Route size={17} aria-hidden="true" /></div>
            <h3 className="mt-6 text-lg font-semibold tracking-tight text-[#f1f8ef]">Una línea. Tu recorrido.</h3>
            <ol className="mt-4 space-y-3 text-xs leading-[1.7] text-[#bdd0c2]">
              {[
                "Empieza en rojo y avanza en horizontal o vertical por las casillas libres.",
                "Evita los obstáculos y no cruces tu camino.",
                "Recorre todas las casillas libres y termina en la meta dorada.",
              ].map((rule,index)=><li key={rule} className="flex gap-3"><span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border border-[#44674b] text-[10px] text-[#a6dbad]">{index+1}</span><span>{rule}</span></li>)}
            </ol>
            <p className="mt-4 text-[10px] leading-4 text-[#a8c2ae]">Puedes deshacer, reiniciar o pedir una pista. La pista puede retroceder el final del recorrido.</p>
          </article>
        </div>
        <footer className="relative flex items-center justify-between border-t border-[#34503b] bg-[#102219] px-6 py-3 text-[10px] text-[#a8c2ae] sm:px-8"><span>Un juego, sin más. Sin evaluar cómo te sientes.</span><span className="ml-4 font-semibold tracking-[0.15em] text-[#a6dbad]">NUXA</span></footer>
      </div>
    </div>
  </section>;
}
