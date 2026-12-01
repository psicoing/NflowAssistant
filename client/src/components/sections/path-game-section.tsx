import { ArrowUpRight, Lightbulb, Route, Sparkles } from "lucide-react";
import PathGame from "@/components/game/PathGame";
import { useLanguageContext } from "@/components/LanguageProvider";

const copy = {
  es: {
    eyebrow: "Una pausa opcional",
    title: "Un momento para jugar",
    intro: "Cambia de ritmo y traza tu camino. Un pequeño espacio para ti, también dentro de NUXA.",
    badges: ["Sin reloj", "Sin competencia", "Sin registro"],
    pauseLabel: "Tu pausa",
    reasonLabel: "El motivo",
    pauseNote: "Solo si te apetece. Tú eliges cuándo parar.",
    whyTitle: "A veces, viene bien cambiar de ritmo.",
    whyBody: "Por eso incluimos un pequeño entretenimiento entre conversaciones. Una pausa sencilla, sin objetivos que cumplir.",
    disclaimer: "No es una terapia ni forma parte del acompañamiento.",
    rulesTitle: "Cómo se juega",
    rulesHeading: "Una línea. Tu recorrido.",
    controlsNote: "Puedes deshacer, reiniciar o pedir una pista. La pista puede retroceder el final del recorrido.",
    footer: "Un juego, sin más. Sin evaluar cómo te sientes.",
    rules: [
      "Empieza en rojo y avanza en horizontal o vertical por las casillas libres adyacentes.",
      "Evita los obstáculos y no cruces tu camino.",
      "Recorre todas las casillas libres y termina en la meta dorada.",
    ],
    gameHeading: "Traza tu camino",
    gameHint: "Toca el pequeño tablero y juega a tu ritmo.",
  },
  en: {
    eyebrow: "An optional pause",
    title: "A moment to play",
    intro: "Change pace and trace your path. A little space for yourself, here in NUXA too.",
    badges: ["No clock", "No competition", "No sign-up"],
    pauseLabel: "Your pause",
    reasonLabel: "The reason",
    pauseNote: "Only if you feel like it. You choose when to stop.",
    whyTitle: "Sometimes, a change of pace feels good.",
    whyBody: "That’s why we included a little entertainment between conversations. A simple pause, with no targets to meet.",
    disclaimer: "It is not therapy or part of the support itself.",
    rulesTitle: "How to play",
    rulesHeading: "One line. Your path.",
    controlsNote: "Undo, restart or ask for a hint. A hint may rewind the end of your path.",
    footer: "Just a game. It does not assess how you feel.",
    rules: [
      "Start on the red square and move through free, adjacent squares—horizontally or vertically.",
      "Avoid obstacles and don’t cross your own path.",
      "Visit every free square before reaching the gold finish.",
    ],
    gameHeading: "Trace your path",
    gameHint: "Tap the little board and play at your own pace.",
  },
  fr: {
    eyebrow: "Une pause facultative",
    title: "Un instant pour jouer",
    intro: "Changez de rythme et tracez votre chemin. Un petit espace pour vous, aussi dans NUXA.",
    badges: ["Sans chronomètre", "Sans compétition", "Sans inscription"],
    pauseLabel: "Votre pause",
    reasonLabel: "Le pourquoi",
    pauseNote: "Seulement si vous en avez envie. Vous choisissez quand arrêter.",
    whyTitle: "Parfois, changer de rythme fait du bien.",
    whyBody: "C’est pourquoi nous proposons un petit divertissement entre deux conversations. Une pause simple, sans objectifs à atteindre.",
    disclaimer: "Ce n’est ni une thérapie ni une partie de l’accompagnement.",
    rulesTitle: "Comment jouer",
    rulesHeading: "Une ligne. Votre parcours.",
    controlsNote: "Annulez, recommencez ou demandez un indice. Un indice peut faire reculer la fin de votre chemin.",
    footer: "Juste un jeu. Sans évaluer ce que vous ressentez.",
    rules: [
      "Commencez sur la case rouge et avancez vers les cases libres voisines, horizontalement ou verticalement.",
      "Évitez les obstacles et ne croisez pas votre propre chemin.",
      "Parcourez toutes les cases libres avant d’atteindre l’arrivée dorée.",
    ],
    gameHeading: "Tracez votre chemin",
    gameHint: "Touchez le petit plateau et jouez à votre rythme.",
  },
} as const;

export default function PathGameSection() {
  const { currentLanguage } = useLanguageContext();
  const language = currentLanguage === "en" || currentLanguage === "fr" ? currentLanguage : "es";
  const content = copy[language];

  return (
    <section
      aria-labelledby="path-game-section-title"
      className="bg-[#eaf2ee] px-4 py-8 text-[#effbf3] sm:px-8 sm:py-12"
    >
      <div className="mx-auto max-w-7xl overflow-hidden rounded-[28px] border border-[#a9c9b5] bg-[#ddebe2] p-2 shadow-[0_16px_45px_-30px_#173e2a70] sm:p-3">
        <div className="relative overflow-hidden rounded-[21px] bg-[#0b1913]">
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-52 h-[460px] w-[460px] rounded-full border border-[#547d55]/20 bg-[radial-gradient(circle,#254b32_0%,transparent_68%)]" />
          <header className="relative flex flex-col justify-between gap-4 border-b border-[#34503b] px-6 py-7 sm:flex-row sm:items-end sm:px-8">
            <div className="max-w-xl">
              <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a1ddb1]">
                <Sparkles size={13} aria-hidden="true" />{content.eyebrow}
              </p>
              <h2 id="path-game-section-title" className="mt-3 text-[27px] font-semibold leading-tight tracking-[-0.035em] text-[#f1f8ef] sm:text-[32px]">
                {content.title}<span className="text-[#a6dbad]">.</span>
              </h2>
              <p className="mt-2 max-w-md text-[13px] leading-6 text-[#bdd0c2]">{content.intro}</p>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-2 pb-1 text-[10px] font-medium text-[#c7d9c9]">
              {content.badges.map(badge => <span key={badge} className="flex items-center gap-1.5"><span aria-hidden="true" className="h-1 w-1 rounded-full bg-[#a6dbad]" />{badge}</span>)}
            </div>
          </header>
          <div className="relative grid grid-cols-1 lg:grid-cols-[0.95fr_1fr_1.2fr]">
            <article className="relative flex min-w-0 flex-col justify-between gap-7 bg-[#152b1e] p-6 sm:p-8">
              <div className="flex items-center justify-between text-[#a6dbad]">
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em]">01 / {content.pauseLabel}</span><ArrowUpRight size={17} aria-hidden="true" />
              </div>
              <div className="flex min-w-0 items-center gap-4 sm:gap-5">
                <div className="shrink-0 rounded-2xl border border-[#578463]/50 bg-[#203c2a] p-2 shadow-[0_6px_24px_#0002] [&_button]:text-[#c4ead1] sm:p-3"><PathGame /></div>
                <div className="min-w-0">
                  <h3 className="break-words text-lg font-semibold tracking-tight text-[#f1f8ef]">{content.gameHeading}</h3>
                  <p className="mt-2 text-xs leading-5 text-[#bdd0c2]">{content.gameHint}</p>
                </div>
              </div>
              <p className="border-t border-[#36553d] pt-4 text-[11px] text-[#a8c2ae]">{content.pauseNote}</p>
            </article>
            <article className="min-w-0 border-t border-[#34503b] p-6 sm:p-8 lg:border-l lg:border-t-0">
              <div className="flex items-center justify-between text-[#a6dbad]">
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em]">02 / {content.reasonLabel}</span><Lightbulb size={17} aria-hidden="true" />
              </div>
              <h3 className="mt-6 max-w-[220px] text-lg font-semibold leading-snug tracking-tight text-[#f1f8ef]">{content.whyTitle}</h3>
              <p className="mt-3 text-[13px] leading-[1.8] text-[#bdd0c2]">{content.whyBody}</p>
              <p className="mt-5 border-l-2 border-[#82bc91] pl-3 text-[11px] leading-5 text-[#a8c2ae]">{content.disclaimer}</p>
            </article>
            <article className="min-w-0 border-t border-[#34503b] p-6 sm:p-8 lg:border-l lg:border-t-0">
              <div className="flex items-center justify-between gap-3 text-[#a6dbad]">
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em]">03 / {content.rulesTitle}</span><Route className="shrink-0" size={17} aria-hidden="true" />
              </div>
              <h3 className="mt-6 text-lg font-semibold tracking-tight text-[#f1f8ef]">{content.rulesHeading}</h3>
              <ol className="mt-4 space-y-3 text-xs leading-[1.7] text-[#bdd0c2]">
                {content.rules.map((rule, index) => <li key={rule} className="flex gap-3">
                  <span aria-hidden="true" className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border border-[#44674b] text-[10px] text-[#a6dbad]">{index + 1}</span><span>{rule}</span>
                </li>)}
              </ol>
              <p className="mt-4 text-[10px] leading-4 text-[#a8c2ae]">{content.controlsNote}</p>
            </article>
          </div>
          <footer className="relative flex items-center justify-between border-t border-[#34503b] bg-[#102219] px-6 py-3 text-[10px] text-[#a8c2ae] sm:px-8">
            <span>{content.footer}</span><span className="ml-4 font-semibold tracking-[0.15em] text-[#a6dbad]">NUXA</span>
          </footer>
        </div>
      </div>
    </section>
  );
}
