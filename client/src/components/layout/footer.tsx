import { Link } from "wouter";
import { Brain, Linkedin } from "lucide-react";
import { useLanguageContext } from "@/components/LanguageProvider";

export default function Footer() {
  const { t } = useLanguageContext();
  return (
    <footer className="bg-nflow-dark border-t border-gray-800 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Brand Section */}
          <div className="col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center">
                <Brain className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">NUXA</span>
              <span className="text-xs bg-teal-500/20 text-teal-400 px-2 py-1 rounded-full">
                versión beta 1-04
              </span>
            </div>
            <p className="text-gray-400 mb-6 max-w-md text-xs">{t('footer.tagline')}</p>
            <nav aria-label="NUXA internacional" className="mb-5 flex flex-wrap gap-x-4 gap-y-2 text-xs text-teal-300">
              <a href="/es/" className="hover:underline">España · ES</a>
              <a href="/en-us/" className="hover:underline">United States · EN</a>
              <a href="/en-gb/" className="hover:underline">United Kingdom · EN</a>
              <a href="/fr/" className="hover:underline">France · FR</a>
              <a href="/es/editorial-policy" className="hover:underline">Política editorial</a>
            </nav>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="https://insneuronmeg.xyz"
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="inline-flex h-11 min-w-11 items-center justify-center rounded-xl border border-teal-700/60 bg-teal-950/50 px-3 text-xs font-semibold text-teal-100 transition-colors hover:border-teal-400 hover:bg-teal-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 motion-reduce:transition-none"
                aria-label="INS NEURONMEG (abre en una pestaña nueva)"
                title="INS NEURONMEG"
              >
                INS
              </a>
              <a 
                href="https://jobda.org/"
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="inline-flex h-11 min-w-11 items-center justify-center rounded-xl border border-teal-700/60 bg-teal-950/50 px-3 text-xs font-semibold text-teal-100 transition-colors hover:border-teal-400 hover:bg-teal-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 motion-reduce:transition-none"
                aria-label="JOBDA (abre en una pestaña nueva)"
                title="JOBDA"
              >
                JB
              </a>
              <a 
                href="https://www.linkedin.com/in/empordajobs/"
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="inline-flex h-11 min-w-11 items-center justify-center rounded-xl border border-teal-700/60 bg-teal-950/50 px-3 text-xs font-semibold text-teal-100 transition-colors hover:border-teal-400 hover:bg-teal-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 motion-reduce:transition-none"
                aria-label="LinkedIn (abre en una pestaña nueva)"
                title="LinkedIn"
              >
                <Linkedin className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm">{t('footer.services')}</h4>
            <ul className="space-y-1.5">
              <li>
                <Link href="/ejemplos-chat" className="text-gray-400 hover:text-white transition-colors text-sm">
                  {t('footer.chat')}
                </Link>
              </li>
              <li>
                <Link href="/recursos-gratuitos" className="text-gray-400 hover:text-white transition-colors text-sm">
                  {t('footer.resources')}
                </Link>
              </li>
              <li>
                <Link href="/blog" className="text-gray-400 hover:text-white transition-colors text-sm">
                  {t('footer.blog')}
                </Link>
              </li>
              <li>
                <Link href="/precios" className="text-gray-400 hover:text-white transition-colors text-sm">
                  {t('footer.pricing')}
                </Link>
              </li>
              <li>
                <Link href="/app-movil" className="text-gray-400 hover:text-white transition-colors text-sm">
                  Aplicación Móvil
                </Link>
              </li>
              <li>
                <Link href="/empresa-privada" className="text-gray-400 hover:text-white transition-colors text-sm">
                  Empresa Privada
                </Link>
              </li>
              <li>
                <Link href="/sector-publico" className="text-gray-400 hover:text-white transition-colors text-sm">
                  Sector Público
                </Link>
              </li>
              <li>
                <Link href="/quienes-somos" className="text-gray-400 hover:text-white transition-colors text-sm">
                  Quiénes Somos
                </Link>
              </li>
              <li>
                <a href="/#atencion-profesional" className="text-gray-400 hover:text-white transition-colors text-sm">
                  Atención profesional
                </a>
              </li>
              <li>
                <Link href="/control-parental" className="text-gray-400 hover:text-white transition-colors text-sm">
                  Control Parental
                </Link>
              </li>
              <li>
                <Link href="/control-shell" className="text-gray-400 hover:text-white transition-colors text-sm">
                  Control Shell
                </Link>
              </li>
              <li>
                <Link href="/competencia-nuxa" className="text-gray-400 hover:text-white transition-colors text-sm">
                  Competencia NUXA
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm">{t('footer.legal')}</h4>
            <ul className="space-y-1.5">
              <li>
                <Link href="/legal/aviso-legal" className="text-gray-400 hover:text-white transition-colors text-sm">
                  {t('footer.legal.notice')}
                </Link>
              </li>
              <li>
                <Link href="/legal/privacidad" className="text-gray-400 hover:text-white transition-colors text-sm">
                  {t('footer.legal.privacy')}
                </Link>
              </li>
              <li>
                <Link href="/legal/cookies" className="text-gray-400 hover:text-white transition-colors text-sm">
                  {t('footer.legal.cookies')}
                </Link>
              </li>
              <li>
                <button 
                  onClick={() => {
                    const event = new CustomEvent('openCookiePreferences');
                    window.dispatchEvent(event);
                  }}
                  className="text-gray-400 hover:text-white transition-colors text-left text-sm"
                >
                  {t('footer.legal.cookiePrefs')}
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Section - Compacted */}
        <div className="border-t border-gray-800 mt-6 pt-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-white font-semibold text-sm">GRUPO JOBDA</span>
            <span className="text-gray-500">Empordajobs SL • B02701100 • Portbou, España • © 2025 {t('footer.rights')} • empordajobs@gmail.com • +34 660 45 21 36</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
