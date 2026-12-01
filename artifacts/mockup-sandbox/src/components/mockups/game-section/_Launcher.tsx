import { useState } from "react";
// Extracted launcher markup; the real game's dialog is intentionally not imported
// into the isolated design preview. No network, accounts or analytics.
export default function Launcher() {
  const [show, setShow] = useState(false);
  const path = [0,1,6,11,16,21,20];
  const blocked = new Set([2,7,12,18,22]);
  return <>
    <button type="button" onClick={() => setShow(!show)} aria-label="Traza tu camino · Jugar" className="group inline-flex w-fit flex-col items-center gap-1 rounded-lg text-center text-[#c4ead1] transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#91dfa9] focus-visible:ring-offset-2">
      <span className="block h-[76px] w-[76px] overflow-hidden rounded-[13px] border border-[#ead0cb] bg-[#fffaf7] p-[5px] shadow-[0_3px_10px_rgba(89,54,43,0.09)]">
        <span className="relative grid h-full w-full grid-cols-5 grid-rows-5 overflow-hidden rounded-[8px] border border-[#e8dcd3]">
          <svg viewBox="0 0 500 500" className="pointer-events-none absolute inset-0 z-10 h-full w-full" aria-hidden="true"><polyline points={path.map(cell => `${cell%5*100+50},${Math.floor(cell/5)*100+50}`).join(" ")} fill="none" stroke="#397c79" strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" /></svg>
          {Array.from({length:25},(_,cell)=><span key={cell} className={`border-[0.5px] border-[#eee3dc] ${blocked.has(cell)?"bg-[#c77968]":path.includes(cell)?"bg-[#e4f0eb]":"bg-[#fffdf9]"}`} />)}
          <span className="pointer-events-none absolute left-[5px] top-[5px] z-20 h-[7px] w-[7px] rounded-full border-2 border-[#fffaf7] bg-[#a5362d]" />
        </span>
      </span>
      <span className="whitespace-nowrap text-[10px] font-semibold leading-tight tracking-[-0.01em] sm:text-[11px]">Traza tu camino · Jugar</span>
    </button>
    {show && <p role="status" className="mt-3 max-w-40 text-xs leading-5 text-[#c4ead1]">Vista de diseño. El juego original se mantiene sin cambios en la app.</p>}
  </>;
}
