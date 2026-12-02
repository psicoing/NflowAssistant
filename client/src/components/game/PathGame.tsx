import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Lightbulb, RotateCcw, Undo2 } from "lucide-react";
import { useLanguageContext } from "@/components/LanguageProvider";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { advancePath, cellsAdjacent, hintPath, isPathComplete, PATH_LEVELS } from "@/lib/path-game";

const copy = {
  es: {
    caption: "Traza tu camino · Jugar",
    title: "Traza tu camino",
    description: "Arrastra o toca casillas vecinas, sin diagonales ni cruces. Recorre todas las casillas libres antes de llegar al final.",
    hintNotice: "La pista puede retroceder parte de tu línea para mostrar un camino posible.",
    start: "Inicio",
    finish: "Final",
    blocked: "Obstáculo",
    empty: "Libre",
    level: "Nivel",
    undo: "Deshacer",
    restart: "Reiniciar",
    hint: "Pista",
    next: "Siguiente nivel",
    playAgain: "Volver a jugar",
    allComplete: (count: number) => `Has completado los ${count} niveles.`,
    expert: "Dificultad muy alta",
    complete: "Camino completo",
    completeText: "Has recorrido todas las casillas. Buen trabajo.",
    progress: "Casillas recorridas",
    keyboard: "También puedes usar las flechas del teclado.",
    close: "Cerrar",
    boardLabel: "Tablero de Traza tu camino",
    cell: (n: number) => `Casilla ${n}`,
  },
  en: {
    caption: "Trace your path · Play",
    title: "Trace your path",
    description: "Drag or tap neighboring tiles, without diagonals or crossings. Visit every open tile before reaching the finish.",
    hintNotice: "A hint may rewind part of your line to show a possible route.",
    start: "Start",
    finish: "Finish",
    blocked: "Obstacle",
    empty: "Open",
    level: "Level",
    undo: "Undo",
    restart: "Restart",
    hint: "Hint",
    next: "Next level",
    playAgain: "Play again",
    allComplete: (count: number) => `You completed all ${count} levels.`,
    expert: "Very high difficulty",
    complete: "Path complete",
    completeText: "You visited every tile. Nicely done.",
    progress: "Tiles visited",
    keyboard: "You can also use the arrow keys.",
    close: "Close",
    boardLabel: "Trace your path game board",
    cell: (n: number) => `Tile ${n}`,
  },
  fr: {
    caption: "Tracez votre chemin · Jouer",
    title: "Tracez votre chemin",
    description: "Glissez ou touchez les cases voisines, sans diagonales ni croisements. Parcourez toutes les cases libres avant l’arrivée.",
    hintNotice: "Un indice peut faire reculer votre ligne pour montrer un chemin possible.",
    start: "Départ",
    finish: "Arrivée",
    blocked: "Obstacle",
    empty: "Libre",
    level: "Niveau",
    undo: "Annuler",
    restart: "Recommencer",
    hint: "Indice",
    next: "Niveau suivant",
    playAgain: "Rejouer",
    allComplete: (count: number) => `Vous avez terminé les ${count} niveaux.`,
    expert: "Très difficile",
    complete: "Chemin terminé",
    completeText: "Vous avez parcouru toutes les cases. Bravo.",
    progress: "Cases parcourues",
    keyboard: "Les flèches du clavier fonctionnent aussi.",
    close: "Fermer",
    boardLabel: "Plateau du jeu Tracez votre chemin",
    cell: (n: number) => `Case ${n}`,
  },
} as const;

const miniBlocked = new Set([2, 7, 12, 18, 22]);
const miniPath = [0, 1, 6, 11, 16, 21, 20];

export default function PathGame() {
  const { currentLanguage } = useLanguageContext();
  const language = currentLanguage === "en" || currentLanguage === "fr" ? currentLanguage : "es";
  const text = copy[language];
  const [open, setOpen] = useState(false);
  const [levelIndex, setLevelIndex] = useState(0);
  const level = PATH_LEVELS[levelIndex];
  const [path, setPath] = useState<number[]>(() => [PATH_LEVELS[0].solution[0]]);
   const draggingPointer = useRef<number | null>(null);
   const launcher = useRef<HTMLButtonElement>(null);
  const complete = isPathComplete(level, path);
  const visited = new Set(path);

  const selectLevel = (index: number) => {
    const nextLevel = PATH_LEVELS[index];
    setLevelIndex(index);
    setPath([nextLevel.solution[0]]);
  };

  const moveTo = (cell: number) => {
    setPath((current) => {
      const next = advancePath(level, current, cell);
      return next.length === current.length && next.every((value, index) => value === current[index]) ? current : next;
    });
  };

  const getCellFromPointer = (event: PointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    if (x < 0 || y < 0 || x >= bounds.width || y >= bounds.height) return -1;
    const col = Math.floor((x / bounds.width) * level.size);
    const row = Math.floor((y / bounds.height) * level.size);
    return row * level.size + col;
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const offset: Record<string, number> = {
      ArrowUp: -level.size,
      ArrowDown: level.size,
      ArrowLeft: -1,
      ArrowRight: 1,
    };
    const delta = offset[event.key];
    if (delta === undefined) return;
    event.preventDefault();
    const from = path[path.length - 1];
    const target = from + delta;
    if (target < 0 || target >= level.size * level.size) return;
    if ((event.key === "ArrowLeft" || event.key === "ArrowRight") && Math.floor(target / level.size) !== Math.floor(from / level.size)) return;
    if (cellsAdjacent(level.size, from, target)) moveTo(target);
  };

  const undo = () => setPath((current) => current.length > 1 ? current.slice(0, -1) : current);
  const restart = () => setPath([level.solution[0]]);
  const hint = () => setPath((current) => hintPath(level, current));

  return (
    <>
      <button
        ref={launcher}
        type="button"
        onClick={() => setOpen(true)}
        aria-label={text.caption}
        className="group inline-flex w-fit flex-col items-center gap-1 rounded-lg text-center text-[#594d47] transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a5362d] focus-visible:ring-offset-2"
      >
        <span className="block h-[76px] w-[76px] overflow-hidden rounded-[13px] border border-[#ead0cb] bg-[#fffaf7] p-[5px] shadow-[0_3px_10px_rgba(89,54,43,0.09)] transition-shadow group-hover:shadow-[0_6px_16px_rgba(89,54,43,0.15)]">
          <span className="relative grid h-full w-full grid-cols-5 grid-rows-5 overflow-hidden rounded-[8px] border border-[#e8dcd3]">
            <svg viewBox="0 0 500 500" className="pointer-events-none absolute inset-0 z-10 h-full w-full" aria-hidden="true">
              <polyline points={miniPath.map((cell) => `${(cell % 5) * 100 + 50},${Math.floor(cell / 5) * 100 + 50}`).join(" ")} fill="none" stroke="#397c79" strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {Array.from({ length: 25 }, (_, cell) => (
              <span
                key={cell}
                className={`border-[0.5px] border-[#eee3dc] ${miniBlocked.has(cell) ? "bg-[#c77968]" : miniPath.includes(cell) ? "bg-[#e4f0eb]" : "bg-[#fffdf9]"}`}
              />
            ))}
            <span className="pointer-events-none absolute left-[5px] top-[5px] z-20 h-[7px] w-[7px] rounded-full border-2 border-[#fffaf7] bg-[#a5362d]" />
          </span>
        </span>
        <span className="whitespace-nowrap text-[10px] font-semibold leading-tight tracking-[-0.01em] sm:text-[11px]">{text.caption}</span>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          overlayClassName="z-[80]"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            launcher.current?.focus();
          }}
          aria-label={text.title}
          className="z-[81] flex max-h-[calc(100dvh_-_1rem_-_env(safe-area-inset-top)_-_env(safe-area-inset-bottom))] w-[calc(100%_-_1rem)] max-w-[460px] flex-col gap-0 overflow-hidden rounded-[22px] border border-[#eadbd3] bg-[#fffaf6] p-0 text-[#342e2b] shadow-[0_24px_80px_rgba(45,32,28,0.22)] sm:max-h-[calc(100dvh_-_2rem)] sm:w-[calc(100%_-_2rem)]"
        >
          <div className="min-h-0 overflow-y-auto overscroll-contain px-4 pb-3 pt-5 sm:px-6 sm:pt-6">
            <DialogHeader className="pr-8 text-left">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#a5362d]">{text.level} {level.id}{level.difficulty === "expert" && <span className="ml-2 tracking-normal">· {text.expert}</span>}</p>
              <DialogTitle className="mt-1 font-serif text-[23px] font-medium leading-tight tracking-[-0.03em] text-[#342e2b] sm:text-[28px]">{text.title}</DialogTitle>
              <DialogDescription className="mt-1 max-w-[390px] text-xs leading-5 text-[#70635d]">{text.description}</DialogDescription>
            </DialogHeader>

            <div className="mt-3 flex items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-[12px] font-semibold text-[#574b45]">
                <span>{text.level}</span>
                <select
                  aria-label={text.level}
                  value={levelIndex}
                  onChange={(event) => selectLevel(Number(event.target.value))}
                  className="h-9 rounded-lg border border-[#e6d7cf] bg-[#fffdfb] px-2.5 text-[12px] font-semibold text-[#342e2b] outline-none transition focus:border-[#4e8581] focus:ring-2 focus:ring-[#4e8581]/20"
                >
                  {PATH_LEVELS.map((item, index) => <option key={item.id} value={index}>{item.id}</option>)}
                </select>
              </label>
              <p aria-live="polite" className="text-right text-[11px] font-medium tabular-nums text-[#81736c]">{text.progress}: <span className="text-[#423934]">{path.length}/{level.solution.length}</span></p>
            </div>

            <div
              role="group"
              tabIndex={0}
              aria-label={text.boardLabel}
              onKeyDown={handleKeyDown}
              onPointerDown={(event) => {
                if (!event.isPrimary || event.button !== 0) return;
                const button = (event.target as HTMLElement).closest<HTMLElement>("[data-cell]");
                if (!button) return;
                event.preventDefault();
                event.currentTarget.focus();
                draggingPointer.current = event.pointerId;
                event.currentTarget.setPointerCapture(event.pointerId);
                moveTo(Number(button.dataset.cell));
              }}
              onPointerMove={(event) => {
                if (draggingPointer.current !== event.pointerId) return;
                const cell = getCellFromPointer(event);
                if (cell >= 0) moveTo(cell);
              }}
              onPointerUp={(event) => {
                draggingPointer.current = null;
                if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
              }}
              onPointerCancel={(event) => {
                draggingPointer.current = null;
                if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
              }}
              onLostPointerCapture={() => { draggingPointer.current = null; }}
              className="relative mx-auto mt-3 grid aspect-square w-[min(100%,340px,max(200px,calc(100dvh_-_380px)))] shrink-0 touch-none select-none overflow-hidden rounded-[15px] border border-[#e4d7cf] bg-[#f6eee8] shadow-[0_8px_24px_rgba(84,61,51,0.09)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#397c79]"
              style={{ gridTemplateColumns: `repeat(${level.size}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${level.size}, minmax(0, 1fr))` }}
            >
              <svg
                viewBox={`0 0 ${level.size * 100} ${level.size * 100}`}
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 z-10 h-full w-full"
                aria-hidden="true"
              >
                {path.length > 1 && (
                  <polyline
                    points={path.map((cell) => `${(cell % level.size) * 100 + 50},${Math.floor(cell / level.size) * 100 + 50}`).join(" ")}
                    fill="none"
                    stroke="#438985"
                    strokeWidth="15"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
              </svg>
              {Array.from({ length: level.size * level.size }, (_, cell) => {
                const blocked = level.blocked.includes(cell);
                const isStart = cell === level.solution[0];
                const isFinish = cell === level.solution[level.solution.length - 1];
                return (
                  <button
                    type="button"
                    key={cell}
                    data-cell={cell}
                    tabIndex={-1}
                    aria-label={`${text.cell(cell + 1)}${blocked ? `, ${text.blocked}` : isStart ? `, ${text.start}` : isFinish ? `, ${text.finish}` : ""}`}
                    aria-pressed={visited.has(cell)}
                    disabled={blocked}
                    onClick={(event) => { if (event.detail === 0) moveTo(cell); }}
                    className={`relative z-0 grid min-h-0 min-w-0 place-items-center border-[0.5px] border-[#e5d9d1] outline-none transition-colors focus-visible:z-20 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#a5362d] disabled:cursor-not-allowed ${
                      blocked ? "bg-[#bd7567]" : visited.has(cell) ? "bg-[#dcebe5]" : "bg-[#fffdf9] hover:bg-[#f7eee8]"
                    }`}
                  >
                    {isStart && <span className="relative z-20 grid h-[58%] w-[58%] place-items-center rounded-full border-[3px] border-[#fffdf9] bg-[#a5362d] text-[9px] font-bold text-white shadow-sm sm:text-[10px]">{level.size >= 7 ? text.start[0] : text.start}</span>}
                    {!isStart && isFinish && <span className="relative z-20 grid h-[58%] w-[58%] place-items-center rounded-full border-[3px] border-[#fffdf9] bg-[#d9a14f] text-[9px] font-bold text-[#342e2b] shadow-sm sm:text-[10px]">{level.size >= 7 ? text.finish[0] : text.finish}</span>}
                    {blocked && <span className="relative z-20 h-[27%] w-[27%] rotate-45 border border-[#8c5147]/70 bg-[#f0b1a3]/70" />}
                  </button>
                );
              })}
            </div>

            <div className="mx-auto mt-3 flex max-w-[340px] items-center justify-between gap-2 text-[10px] font-medium text-[#71635c]">
              <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-[#a5362d]" />{text.start}</span>
              <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-[#d9a14f]" />{text.finish}</span>
              <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rotate-45 bg-[#bd7567]" />{text.blocked}</span>
            </div>
            <p className="mx-auto mt-2 hidden max-w-[340px] text-center text-[10px] text-[#8b7d75] sm:block">{text.keyboard}</p>
          </div>

          <div className="shrink-0 border-t border-[#eadbd3] bg-[#fffaf6] px-4 py-3 sm:px-6">
            {complete && (
              <div role="status" className="mx-auto mb-2 max-w-[340px] rounded-xl border border-[#c8ddd3] bg-[#edf5f0] px-3 py-2 text-center">
                <p className="text-[13px] font-semibold text-[#285e59]">{text.complete}</p>
                <p className="mt-0.5 text-[11px] text-[#536d64]">{levelIndex === PATH_LEVELS.length - 1 ? text.allComplete(PATH_LEVELS.length) : text.completeText}</p>
                <button type="button" onClick={() => selectLevel((levelIndex + 1) % PATH_LEVELS.length)} className="mt-2 flex min-h-11 w-full items-center justify-center rounded-xl bg-[#397c79] px-4 text-xs font-semibold text-white transition hover:bg-[#2d6a66] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#397c79] focus-visible:ring-offset-2">
                  {levelIndex < PATH_LEVELS.length - 1 ? text.next : text.playAgain}
                </button>
              </div>
            )}

            <div className="mx-auto grid max-w-[340px] grid-cols-3 gap-2">
              <button type="button" onClick={undo} disabled={path.length <= 1} className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#e5d6ce] bg-[#fffdfb] px-2 text-[11px] font-semibold text-[#514640] transition hover:bg-[#f8eee8] disabled:cursor-not-allowed disabled:opacity-45">
                <Undo2 className="h-3.5 w-3.5" />{text.undo}
              </button>
              <button type="button" onClick={restart} className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#e5d6ce] bg-[#fffdfb] px-2 text-[11px] font-semibold text-[#514640] transition hover:bg-[#f8eee8]">
                <RotateCcw className="h-3.5 w-3.5" />{text.restart}
              </button>
              <button type="button" onClick={hint} disabled={complete} className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#c9ded6] bg-[#edf5f0] px-2 text-[11px] font-semibold text-[#316c66] transition hover:bg-[#e1eee8] disabled:cursor-not-allowed disabled:opacity-45">
                <Lightbulb className="h-3.5 w-3.5" />{text.hint}
              </button>
            </div>
            <p className="mx-auto mt-2 max-w-[340px] text-center text-[11px] leading-relaxed text-[#70635d]">{text.hintNotice}</p>

          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
