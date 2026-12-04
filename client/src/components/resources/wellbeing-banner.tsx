import racingImage from "@assets/image_1768242728947.png";

export function WellbeingBanner() {
  return (
    <section className="px-4 py-10 sm:px-6" aria-labelledby="wellbeing-banner-title">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-slate-900 shadow-xl">
        <img
          src={racingImage}
          alt="Coches de Fórmula 1, uno de ellos con el nombre NUXA"
          loading="lazy"
          width={1024}
          height={545}
          className="h-48 w-full object-cover object-right md:absolute md:inset-0 md:h-full"
        />
        <div className="relative bg-gradient-to-b from-slate-800 to-slate-900 p-6 md:min-h-96 md:bg-gradient-to-r md:from-black/95 md:via-black/80 md:to-black/20 md:p-12">
          <div className="max-w-2xl">
            <p className="mb-3 text-xs font-bold tracking-wider text-lime-400 sm:text-sm">
              NUXA · TU RITMO, TU CAMINO
            </p>
            <h2 id="wellbeing-banner-title" className="mb-4 text-xl font-bold leading-snug text-white md:text-3xl">
              Con o sin psicofármacos, pero siempre psicoterapia. Lo importante es encontrarse bien.
            </h2>
            <p className="mb-3 text-sm leading-relaxed text-white/90 md:text-base">
              No importa lo que piensen de ti. Hay cosas que se comparten en la intimidad, no con todo el mundo.
            </p>
            <p className="text-sm italic leading-relaxed text-white/80">
              A nadie le importa si vas o no al psicólogo. Lo que importa es lo que tú decidas explicar, y a quién, si lo necesitas.
            </p>
            <p lang="en" className="mt-4 border-t border-white/20 pt-3 text-xs leading-relaxed text-gray-300">
              With or without medication. What matters is feeling well. You decide what to share and with whom.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
