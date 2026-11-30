import { Lightbulb, Route } from "lucide-react";
import PathGame from "@/components/game/PathGame";
import { useLanguageContext } from "@/components/LanguageProvider";

const copy = {
  es: {
    eyebrow: "Una pausa opcional",
    title: "Un momento para jugar",
    intro: "Si te apetece, haz una pausa breve y traza un camino a tu ritmo. Sin reloj, sin competencia y sin registro.",
    whyTitle: "¿Por qué incluimos un juego?",
    whyBody: "A veces viene bien cambiar de ritmo. Es solo un pequeño entretenimiento entre conversaciones, no una parte del acompañamiento.",
    rulesTitle: "Cómo se juega",
    rules: [
      "Empieza en la casilla roja y avanza por casillas libres adyacentes, en horizontal o vertical.",
      "Evita los obstáculos y no cruces tu propio camino.",
      "Recorre todas las casillas libres antes de llegar a la meta dorada. Puedes deshacer, reiniciar o pedir una pista; una pista puede hacer retroceder el final de tu recorrido.",
    ],
    gameHeading: "Traza tu camino",
    gameHint: "Elige una pausa, solo si te apetece.",
  },
  en: {
    eyebrow: "An optional pause",
    title: "A moment to play",
    intro: "If you feel like it, take a short break and trace a path at your own pace. No clock, no competition, no sign-up.",
    whyTitle: "Why include a game?",
    whyBody: "Sometimes it feels good to change pace. This is simply a little entertainment between conversations, not part of the support itself.",
    rulesTitle: "How to play",
    rules: [
      "Start on the red square and move through free, adjacent squares—horizontally or vertically.",
      "Avoid obstacles and don’t cross your own path.",
      "Visit every free square before reaching the gold finish. Undo, restart or ask for a hint; a hint may rewind the end of your path.",
    ],
    gameHeading: "Trace your path",
    gameHint: "A little pause, only if you feel like it.",
  },
  fr: {
    eyebrow: "Une pause facultative",
    title: "Un instant pour jouer",
    intro: "Si vous en avez envie, faites une courte pause et tracez un chemin à votre rythme. Sans chronomètre, sans compétition et sans inscription.",
    whyTitle: "Pourquoi proposer un jeu ?",
    whyBody: "Changer de rythme peut faire du bien. C’est simplement un petit divertissement entre deux conversations, pas une partie de l’accompagnement.",
    rulesTitle: "Comment jouer",
    rules: [
      "Commencez sur la case rouge et avancez vers les cases libres voisines, horizontalement ou verticalement.",
      "Évitez les obstacles et ne croisez pas votre propre chemin.",
      "Parcourez toutes les cases libres avant d’atteindre l’arrivée dorée. Annulez, recommencez ou demandez un indice ; un indice peut faire reculer la fin de votre chemin.",
    ],
    gameHeading: "Tracez votre chemin",
    gameHint: "Une petite pause, si vous en avez envie.",
  },
} as const;

export default function PathGameSection() {
  const { currentLanguage } = useLanguageContext();
  const language = currentLanguage === "en" || currentLanguage === "fr" ? currentLanguage : "es";
  const content = copy[language];

  return (
    <section
      aria-label={content.eyebrow}
      className="bg-[#eaf2ee] px-4 pb-12 pt-3 text-[#effbf3] sm:px-7 sm:pb-16 sm:pt-5 lg:px-10"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch gap-3 sm:gap-4 lg:grid-cols-3">
        <article className="group relative flex min-w-0 items-center gap-4 overflow-hidden rounded-2xl border border-[#28533e] bg-[#0b1711] p-5 transition-colors duration-200 hover:border-[#62ba85] hover:bg-[#10261a] motion-reduce:transition-none sm:p-6">
          <span aria-hidden="true" className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full border border-[#62ba85]/25 transition-transform duration-300 group-hover:scale-110 motion-reduce:transition-none" />
          <div className="relative shrink-0 [&_button]:text-[#c4ead1]">
            <PathGame />
          </div>
          <div className="relative min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#91dfa9]">{content.eyebrow}</p>
            <h2 className="mt-1 text-lg font-semibold leading-tight tracking-[-0.025em] text-[#effbf3]">{content.gameHeading}</h2>
            <p className="mt-1.5 text-xs leading-5 text-[#bdd2c5]">{content.gameHint}</p>
          </div>
        </article>

        <article className="min-w-0 rounded-2xl border border-[#28533e] bg-[#10271b] p-5 sm:p-6">
          <div className="flex items-start gap-3.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#214d33] text-[#a4efb7]">
              <Lightbulb aria-hidden="true" className="h-[18px] w-[18px]" strokeWidth={1.8} />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#91dfa9]">{content.eyebrow}</p>
              <h2 className="mt-1 text-base font-semibold leading-snug tracking-[-0.02em] text-[#effbf3]">{content.whyTitle}</h2>
              <p className="mt-2 text-[13px] leading-[1.65] text-[#bdd2c5]">{content.whyBody}</p>
            </div>
          </div>
        </article>

        <article className="min-w-0 rounded-2xl border border-[#28533e] bg-[#0b1711] p-5 sm:p-6">
          <div className="flex items-start gap-3.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#214d33] text-[#a4efb7]">
              <Route aria-hidden="true" className="h-[18px] w-[18px]" strokeWidth={1.8} />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#91dfa9]">{content.eyebrow}</p>
              <h2 className="mt-1 text-base font-semibold leading-snug tracking-[-0.02em] text-[#effbf3]">{content.rulesTitle}</h2>
              <ol className="mt-2.5 space-y-1.5 text-[12px] leading-[1.55] text-[#bdd2c5]">
                {content.rules.map((rule, index) => (
                  <li key={rule} className="flex items-start gap-2">
                    <span aria-hidden="true" className="mt-[2px] shrink-0 font-mono text-[10px] font-semibold text-[#91dfa9]">0{index + 1}</span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
