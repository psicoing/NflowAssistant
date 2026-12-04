import nuxaReparacionesImg from "@assets/image_1768235389814.png";
import mantenimientoImg from "@assets/generated_images/nuxa-mantenimiento-sin-anatomia-banner.jpg";
import atencionImg from "@assets/generated_images/nuxa-atencion-sin-anatomia.jpg";

export default function MentalCareBanners() {
  return (
    <section
      id="cuidar-mente"
      aria-label="Cuidar la mente también importa"
      className="bg-[#050d09] px-4 py-10 sm:px-6 sm:py-14"
    >
      <div className="mx-auto max-w-5xl space-y-5 sm:space-y-7">
        {/* Primera Tarjeta - NUXA Reparaciones */}
        <div className="bg-gradient-to-br from-[#143821] via-[#0a1c12] to-black rounded-3xl border border-[#3b7049] overflow-hidden mb-12 shadow-xl">
          <div className="grid md:grid-cols-2 gap-0 items-center">
            <div className="p-8 md:p-12">
              <div className="inline-flex items-center gap-2 bg-lime-500/20 text-lime-300 px-4 py-2 rounded-full text-sm font-medium mb-6">
                🔧 NUXA Reparaciones
              </div>
              <h2 className="text-2xl md:text-4xl font-bold text-white mb-4 leading-tight">
                Que tu mente vuelva a estar como antes
              </h2>
              <p className="text-[#b5d8bf] text-lg mb-4">
                Let your mind be as it was before
              </p>
              <p className="text-[#d3e5d7] text-sm leading-relaxed">
                A veces solo necesitas un espacio donde alguien te ayude a ajustar las piezas. Sin prisas, sin juicios.<br/>
                <span className="text-[#afcbb7] italic">Sometimes you just need a space where someone helps you adjust the pieces. No rush, no judgment.</span>
              </p>
            </div>
            <div className="m-4 flex items-center justify-center rounded-2xl bg-[#d5e8ae] p-6 md:m-6 md:p-8">
              <img
                src={nuxaReparacionesImg}
                alt="NUXA Reparaciones - Coco Nuxa"
                width={667}
                height={450}
                loading="lazy"
                className="max-w-full h-auto max-h-72 object-contain mix-blend-multiply"
              />
            </div>
          </div>
        </div>

        <article className="overflow-hidden rounded-3xl border border-[#326445] bg-[#102c1d] shadow-[0_18px_50px_-35px_#0009]">
          <div className="grid min-w-0 md:grid-cols-[1.02fr_0.98fr]">
            <div className="min-w-0 px-6 py-7 sm:px-9 sm:py-9 md:px-11 md:py-12">
              <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#4a7653] bg-[#234b2e] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#d8edb6]">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#c4e889]" />
                Cuidar también es atender
              </p>
              <h2 className="max-w-md break-words text-[27px] font-semibold leading-[1.12] tracking-[-0.035em] text-[#f0f6e9] sm:text-[34px]">
                La mente también necesita mantenimiento.
              </h2>
              <p className="mt-5 max-w-lg text-[15px] leading-[1.8] text-[#c9ddcf] sm:text-base">
                La mente también puede estropearse, igual que un coche. Y, al igual que llevamos el coche al mecánico cuando algo falla, debemos cuidar nuestra mente y atender sus problemas.
              </p>
              <p className="mt-7 border-l-2 border-[#b7db80] pl-3 text-[11px] font-medium uppercase tracking-[0.14em] text-[#c3dda9]">
                Pedir apoyo es una forma de cuidarse
              </p>
            </div>
            <div className="relative aspect-[1024/450] overflow-hidden border-t border-[#326445] bg-[#d5e8ae] md:aspect-auto md:min-h-[340px] md:border-l md:border-t-0">
              <img
                src={mantenimientoImg}
                alt="Ilustración de una persona revisando un coche junto a una conversación de apoyo y escucha"
                width={1024}
                height={450}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-contain mix-blend-multiply"
              />
            </div>
          </div>
        </article>

        <article className="overflow-hidden rounded-3xl border border-[#326445] bg-[#08150e] shadow-[0_18px_50px_-35px_#0009]">
          <div className="grid min-w-0 md:grid-cols-[0.92fr_1.08fr]">
            <div className="relative order-2 min-h-[250px] overflow-hidden border-t border-[#326445] bg-[#d5e8ae] md:order-1 md:min-h-[390px] md:border-r md:border-t-0">
              <img
                src={atencionImg}
                alt="Profesional conversa con una mujer con el antebrazo enyesado, utilizando un cuaderno de apoyo"
                width={1024}
                height={1024}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover object-center mix-blend-multiply"
              />
            </div>
            <div className="order-1 min-w-0 px-6 py-7 sm:px-9 sm:py-9 md:order-2 md:px-11 md:py-12">
              <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#4a7653] bg-[#234b2e] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#d8edb6]">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#c4e889]" />
                Atención sin estigma
              </p>
              <h2 className="max-w-md break-words text-[27px] font-semibold leading-[1.12] tracking-[-0.035em] text-[#f0f6e9] sm:text-[34px]">
                El cerebro también necesita reparación.
              </h2>
              <p className="mt-5 max-w-lg text-[15px] leading-[1.8] text-[#c9ddcf] sm:text-base">
                Podemos rompernos un brazo o una pierna. Podemos tener problemas en cualquiera de nuestros órganos. Y también podemos tener problemas en el cerebro. El cerebro es un órgano y, cuando algo no funciona correctamente, necesita atención, evaluación y tratamiento.
              </p>
              <p className="mt-7 border-l-2 border-[#b7db80] pl-3 text-[11px] font-medium uppercase tracking-[0.14em] text-[#c3dda9]">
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
