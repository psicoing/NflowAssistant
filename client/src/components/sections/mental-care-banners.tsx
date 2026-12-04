import nuxaReparacionesImg from "@assets/image_1768235389814.png";
import mantenimientoImg from "@assets/generated_images/nuxa-mantenimiento-mente-banner.jpg";
import cerebroAtencionImg from "@assets/generated_images/nuxa-cerebro-atencion.jpg";

export default function MentalCareBanners() {
  return (
    <section
      id="cuidar-mente"
      aria-label="Cuidar la mente también importa"
      className="bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 px-4 py-10 sm:px-6 sm:py-14"
    >
      <div className="mx-auto max-w-5xl space-y-5 sm:space-y-7">
        {/* Primera Tarjeta - NUXA Reparaciones */}
        <div className="bg-gradient-to-br from-lime-50/10 via-white/5 to-emerald-50/10 backdrop-blur-sm rounded-3xl border border-lime-500/20 overflow-hidden mb-12">
          <div className="grid md:grid-cols-2 gap-0 items-center">
            <div className="p-8 md:p-12">
              <div className="inline-flex items-center gap-2 bg-lime-500/20 text-lime-300 px-4 py-2 rounded-full text-sm font-medium mb-6">
                🔧 NUXA Reparaciones
              </div>
              <h2 className="text-2xl md:text-4xl font-bold text-white mb-4 leading-tight">
                Que tu mente vuelva a estar como antes
              </h2>
              <p className="text-gray-400 text-lg mb-4">
                Let your mind be as it was before
              </p>
              <p className="text-gray-300 text-sm leading-relaxed">
                A veces solo necesitas un espacio donde alguien te ayude a ajustar las piezas. Sin prisas, sin juicios.<br/>
                <span className="text-gray-400 italic">Sometimes you just need a space where someone helps you adjust the pieces. No rush, no judgment.</span>
              </p>
            </div>
            <div className="flex items-center justify-center p-6 md:p-10">
              <img
                src={nuxaReparacionesImg}
                alt="NUXA Reparaciones - Coco Nuxa"
                width={667}
                height={450}
                loading="lazy"
                className="max-w-full h-auto max-h-72 object-contain drop-shadow-2xl"
              />
            </div>
          </div>
        </div>

        <article className="overflow-hidden rounded-3xl border border-[#d4dfcf] bg-[#f4f6ed] shadow-[0_18px_50px_-35px_#0009]">
          <div className="grid min-w-0 md:grid-cols-[1.02fr_0.98fr]">
            <div className="min-w-0 px-6 py-7 sm:px-9 sm:py-9 md:px-11 md:py-12">
              <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#b8cba9] bg-[#e6eedb] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#36543a]">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#7da65e]" />
                Cuidar también es atender
              </p>
              <h2 className="max-w-md break-words text-[27px] font-semibold leading-[1.12] tracking-[-0.035em] text-[#14281c] sm:text-[34px]">
                La mente también necesita mantenimiento.
              </h2>
              <p className="mt-5 max-w-lg text-[15px] leading-[1.8] text-[#425447] sm:text-base">
                La mente también puede estropearse, igual que un coche. Y, al igual que llevamos el coche al mecánico cuando algo falla, debemos cuidar nuestra mente y atender sus problemas.
              </p>
              <p className="mt-7 border-l-2 border-[#88a96c] pl-3 text-[11px] font-medium uppercase tracking-[0.14em] text-[#647b5d]">
                Pedir apoyo es una forma de cuidarse
              </p>
            </div>
            <div className="relative aspect-[1024/450] overflow-hidden border-t border-[#d4dfcf] bg-white md:aspect-auto md:min-h-[340px] md:border-l md:border-t-0">
              <img
                src={mantenimientoImg}
                alt="Ilustración de una persona revisando un coche junto a una conversación de apoyo y escucha"
                width={1024}
                height={450}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-contain"
              />
            </div>
          </div>
        </article>

        <article className="overflow-hidden rounded-3xl border border-[#d4dfcf] bg-[#f4f6ed] shadow-[0_18px_50px_-35px_#0009]">
          <div className="grid min-w-0 md:grid-cols-[0.92fr_1.08fr]">
            <div className="relative order-2 min-h-[250px] overflow-hidden border-t border-[#d4dfcf] bg-[#e8ecdf] md:order-1 md:min-h-[390px] md:border-r md:border-t-0">
              <img
                src={cerebroAtencionImg}
                alt="Profesional explica un modelo anatómico del cerebro a una persona adulta con el antebrazo enyesado"
                width={1024}
                height={1024}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
            </div>
            <div className="order-1 min-w-0 px-6 py-7 sm:px-9 sm:py-9 md:order-2 md:px-11 md:py-12">
              <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#b8cba9] bg-[#e6eedb] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#36543a]">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#7da65e]" />
                Atención sin estigma
              </p>
              <h2 className="max-w-md break-words text-[27px] font-semibold leading-[1.12] tracking-[-0.035em] text-[#14281c] sm:text-[34px]">
                El cerebro también necesita reparación.
              </h2>
              <p className="mt-5 max-w-lg text-[15px] leading-[1.8] text-[#425447] sm:text-base">
                Podemos rompernos un brazo o una pierna. Podemos tener problemas en cualquiera de nuestros órganos. Y también podemos tener problemas en el cerebro. El cerebro es un órgano y, cuando algo no funciona correctamente, necesita atención, evaluación y tratamiento.
              </p>
              <p className="mt-7 border-l-2 border-[#88a96c] pl-3 text-[11px] font-medium uppercase tracking-[0.14em] text-[#647b5d]">
                La salud merece cuidado y respeto
              </p>
            </div>
          </div>
        </article>

        <p className="mx-auto max-w-3xl px-2 pt-2 text-center text-[11px] leading-5 text-[#a8c2ae] sm:text-xs">
          NUXA ofrece orientación general; no diagnostica ni sustituye la evaluación o el tratamiento profesional.
        </p>
      </div>
    </section>
  );
}
