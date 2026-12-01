import { Lightbulb, Route } from "lucide-react";
import Launcher from "./_Launcher";
import "./_group.css";
// Existing section extracted from path-game-section.tsx, Spanish display state.
// The provider and game dialog are replaced only at the sandbox boundary.
export default function Current() {
  const content = {
    eyebrow:"Una pausa opcional", gameHeading:"Traza tu camino", gameHint:"Elige una pausa, solo si te apetece.",
    whyTitle:"¿Por qué incluimos un juego?", whyBody:"A veces viene bien cambiar de ritmo. Es solo un pequeño entretenimiento entre conversaciones, no una parte del acompañamiento.",
    rulesTitle:"Cómo se juega", rules:[
      "Empieza en la casilla roja y avanza por casillas libres adyacentes, en horizontal o vertical.",
      "Evita los obstáculos y no cruces tu propio camino.",
      "Recorre todas las casillas libres antes de llegar a la meta dorada. Puedes deshacer, reiniciar o pedir una pista; una pista puede hacer retroceder el final de tu recorrido."
    ]
  };
  return <div className="nuxa-game-preview">
    <section aria-label={content.eyebrow} className="bg-[#eaf2ee] px-4 pb-12 pt-3 text-[#effbf3] sm:px-7 sm:pb-16 sm:pt-5 lg:px-10">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch gap-3 sm:gap-4 lg:grid-cols-3">
        <article className="group relative flex min-w-0 items-center gap-4 overflow-hidden rounded-2xl border border-[#28533e] bg-[#0b1711] p-5 transition-colors duration-200 hover:border-[#62ba85] hover:bg-[#10261a] motion-reduce:transition-none sm:p-6">
          <span aria-hidden="true" className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full border border-[#62ba85]/25 transition-transform duration-300 group-hover:scale-110 motion-reduce:transition-none" />
          <div className="relative shrink-0 [&_button]:text-[#c4ead1]"><Launcher /></div>
          <div className="relative min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#91dfa9]">{content.eyebrow}</p>
            <h2 className="mt-1 text-lg font-semibold leading-tight tracking-[-0.025em] text-[#effbf3]">{content.gameHeading}</h2>
            <p className="mt-1.5 text-xs leading-5 text-[#bdd2c5]">{content.gameHint}</p>
          </div>
        </article>
        <article className="min-w-0 rounded-2xl border border-[#28533e] bg-[#10271b] p-5 sm:p-6">
          <div className="flex items-start gap-3.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#214d33] text-[#a4efb7]"><Lightbulb aria-hidden="true" className="h-[18px] w-[18px]" strokeWidth={1.8} /></span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#91dfa9]">{content.eyebrow}</p>
              <h2 className="mt-1 text-base font-semibold leading-snug tracking-[-0.02em] text-[#effbf3]">{content.whyTitle}</h2>
              <p className="mt-2 text-[13px] leading-[1.65] text-[#bdd2c5]">{content.whyBody}</p>
            </div>
          </div>
        </article>
        <article className="min-w-0 rounded-2xl border border-[#28533e] bg-[#0b1711] p-5 sm:p-6">
          <div className="flex items-start gap-3.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#214d33] text-[#a4efb7]"><Route aria-hidden="true" className="h-[18px] w-[18px]" strokeWidth={1.8} /></span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#91dfa9]">{content.eyebrow}</p>
              <h2 className="mt-1 text-base font-semibold leading-snug tracking-[-0.02em] text-[#effbf3]">{content.rulesTitle}</h2>
              <ol className="mt-2.5 space-y-1.5 text-[12px] leading-[1.55] text-[#bdd2c5]">{content.rules.map((rule,index)=><li key={rule} className="flex items-start gap-2"><span aria-hidden="true" className="mt-[2px] shrink-0 font-mono text-[10px] font-semibold text-[#91dfa9]">0{index+1}</span><span>{rule}</span></li>)}</ol>
            </div>
          </div>
        </article>
      </div>
    </section>
  </div>;
}
