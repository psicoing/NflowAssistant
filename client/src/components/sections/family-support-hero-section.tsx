import { Users, Shield, Award, Clock, FileText, Brain, Sparkles, ArrowRight, AlertTriangle, BookOpen, Cpu } from "lucide-react";
import { useLocation, Link } from "wouter";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useState } from "react";

const featureCardClass = "flex flex-col items-start gap-4 rounded-2xl border border-[#d6e3dc] bg-white p-5 text-left dark:border-[#315d5b] dark:bg-[#173e3d] sm:p-6";
const featureIconClass = "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#edf2e8] text-[#39685b] dark:bg-[#254f49] dark:text-[#cbdcc4]";
const featureTitleClass = "mb-2 text-lg font-semibold leading-snug tracking-[-0.025em] text-[#173e3d] dark:text-[#f2f4e8]";
const featureDescriptionClass = "text-sm leading-6 text-[#526b68] dark:text-[#c3d8d1]";
const featureLinkClass = "mt-auto inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold text-[#285e51] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#548b7b] focus-visible:ring-offset-2 dark:text-[#cbdcc4]";

export default function FamilySupportHeroSection() {
  const [, setLocation] = useLocation();
  const [isPdfOpen, setIsPdfOpen] = useState(false);
  const [isLegalNoticeOpen, setIsLegalNoticeOpen] = useState(false);

  return (
    <section className="relative overflow-hidden bg-[#f3f6ef] py-10 dark:bg-[#102f33] md:py-16" aria-label="Presentación de NUXA">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          
          {/* Content */}
          <div className="space-y-6 md:space-y-8">
            {/* Main Hero Card */}
            <div className="relative overflow-hidden rounded-[1.75rem] border border-[#d6e3dc] bg-white p-6 text-left dark:border-[#315d5b] dark:bg-[#173e3d] sm:p-10 md:p-12">
              <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-[#d6e3dc] pb-5 dark:border-[#315d5b]">
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#526b68] dark:text-[#c3d8d1]">Tu espacio de bienestar</span>
                <span className="inline-flex min-h-8 items-center gap-2 rounded-full bg-[#edf2e8] px-3 py-1.5 text-xs font-medium text-[#34534f] dark:bg-[#254f49] dark:text-[#e2e9df]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#77977e]" aria-hidden="true" />
                  Prueba gratuita · Sin tarjeta
                </span>
              </div>
              <div className="mb-8">
                <h1 className="mb-4 text-4xl font-semibold leading-tight tracking-[-0.05em] text-[#173e3d] dark:text-[#f2f4e8] sm:text-5xl md:text-6xl">
                  NUXA
                </h1>
                <p className="mb-6 max-w-xl text-2xl font-medium leading-snug tracking-[-0.035em] text-[#285e51] dark:text-[#d2e3ca] md:text-4xl">
                  Hola, ¿me cuentas qué te preocupa?
                </p>
                
                {/* Readable on mobile without relying on a handwriting font. */}
                <div className="mb-8 flex max-w-2xl flex-wrap gap-2">
                  {[
                    "estrés emocional", "ansiedad diaria", "ansiedad laboral", 
                    "estrés en el trabajo", "pensamientos repetitivos", "bloqueo emocional",
                    "problemas familiares", "sentirse desbordado", "cansancio mental",
                    "dificultad para dormir", "preocupación constante", "soledad emocional"
                  ].map((keyword, index) => (
                    <span 
                      key={index}
                      className="rounded-full bg-[#f3f6ef] px-3 py-2 text-xs leading-5 text-[#526b68] dark:bg-[#254f49] dark:text-[#c3d8d1] sm:text-sm"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>

                <div className="space-y-2 rounded-2xl border-l-4 border-[#a8bfa1] bg-[#f3f6ef] p-5 text-sm leading-6 text-[#34534f] dark:bg-[#102f33] dark:text-[#c3d8d1]">
                  <p className="font-bold">NUXA es un orientador en psicología.</p>
                  <p>No realiza tratamientos ni psicoterapia.</p>
                  <p>Su función es ayudarte a aclarar, ordenar y comprender lo que te ocurre, tanto a nivel personal como laboral.</p>
                  <p>Si necesitas atención clínica o psiquiátrica, es importante acudir a un profesional colegiado.</p>
                </div>
              </div>

              {/* Target Audience */}
              <div className="flex flex-col gap-4 border-t border-[#d6e3dc] pt-6 dark:border-[#315d5b] sm:flex-row sm:items-center sm:justify-between">
                <div>
                <p className="text-sm font-semibold tracking-[0.08em] text-[#34534f] dark:text-[#e2e9df]">
                  PERSONAS, FAMILIAS Y EMPRESAS
                </p>
                <p className="mt-2 text-xs text-[#526b68] dark:text-[#c3d8d1]">
                  (antes NUXA se llamaba NFLOW)
                </p>
                </div>
                  <Link href="/precios">
                    <span
                      className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#b8cec2] px-5 py-2 text-sm font-semibold text-[#285e51] transition-colors hover:bg-[#edf2e8] dark:border-[#548075] dark:text-[#e2e9df] dark:hover:bg-[#254f49]"
                      data-testid="badge-tarifas"
                    >
                      Tarifas
                    </span>
                  </Link>
              </div>
            </div>

            {/* Value proposition */}
            <div className="mx-auto max-w-2xl space-y-3 px-2 text-center">
              <p className="text-base leading-7 text-[#34534f] dark:text-[#e2e9df]">
                Aquí puedes recibir una respuesta única y personalizada antes de decidir continuar.
              </p>
              <p className="text-sm leading-6 text-[#526b68] dark:text-[#c3d8d1]">
                NUXA responde en tu idioma, con empatía y foco en tu experiencia.
              </p>
            </div>

            {/* CTA Banner */}
            <div className="w-full mb-10">
              <button
                onClick={() => setLocation("/prueba-gratis")}
                data-testid="button-prueba-nuxa-gratis"
                className="group relative w-full overflow-hidden rounded-[1.75rem] border border-[#315d5b] bg-[#173e3d] px-6 py-7 text-left text-white transition-colors hover:bg-[#214b46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#548b7b] focus-visible:ring-offset-4 sm:px-9 sm:py-9 motion-reduce:transition-none"
              >
                <span className="relative flex flex-col sm:flex-row sm:items-center gap-3">
                  {/* Left: tagline */}
                  <span className="flex-1">
                    <span className="flex items-center gap-2 mb-1">
                      <Sparkles className="h-5 w-5 shrink-0 text-[#cbdcc4]" />
                      <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#cbdcc4]">Prueba gratuita · Sin tarjeta</span>
                    </span>
                    <span className="mt-3 block text-2xl font-semibold leading-tight tracking-[-0.035em] text-[#f2f4e8] sm:text-3xl">
                      Prueba NUXA gratis
                    </span>
                    <span className="mt-3 block max-w-xl text-sm leading-6 text-[#c3d8d1]">
                      "Entrar en el chat de NUXA sin pagar es como probar un Lamborghini."
                    </span>
                  </span>
                  {/* Right: arrow pill */}
                  <span className="mt-3 inline-flex min-h-12 shrink-0 items-center justify-between gap-5 self-start rounded-full bg-[#dce8ce] px-5 py-3 text-sm font-semibold text-[#173e3d] sm:mt-0 sm:self-center">
                    Probar ahora
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </span>
              </button>
            </div>

            {/* Features Grid */}
            <div className="mx-auto grid max-w-6xl gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
              {/* Para Toda la Familia */}
              <div className={featureCardClass}>
                <div className={featureIconClass}>
                  <Users className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <h3 className={featureTitleClass}>Para Toda la Familia</h3>
                  <p className={featureDescriptionClass}>Apoyo integral desde los 12 años</p>
                </div>
                <Link
                  href="/quienes-somos"
                  className={featureLinkClass}
                >
                  Saber más <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              {/* 100% Confidencial */}
              <div className={featureCardClass}>
                <div className={featureIconClass}>
                  <Shield className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <h3 className={featureTitleClass}>100% Confidencial</h3>
                  <p className={featureDescriptionClass}>Privacidad y anonimato garantizados</p>
                </div>
                <button
                  onClick={() => setIsLegalNoticeOpen(true)}
                  className={featureLinkClass}
                >
                  Ver aviso legal <ArrowRight className="w-3 h-3" />
                </button>
              </div>

              {/* Profesional */}
              <div className={featureCardClass}>
                <div className={featureIconClass}>
                  <Award className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <h3 className={featureTitleClass}>Profesional</h3>
                  <p className={featureDescriptionClass}>Basado en 30+ años de experiencia</p>
                </div>
                <Link
                  href="/ejemplos-chat"
                  className={featureLinkClass}
                >
                  Ver ejemplos <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              {/* Con nuxa, equilibrio presente */}
              <div className={featureCardClass}>
                <div className={featureIconClass}>
                  <Clock className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <h3 className={featureTitleClass}>Con nuxa, equilibrio presente</h3>
                  <p className={featureDescriptionClass}>Apoyo cuando lo necesites</p>
                </div>
                <Link
                  href="/sorteo-recursos"
                  className={featureLinkClass}
                >
                  Probar gratis <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>

            {/* Quick access */}
            <nav aria-label="Accesos rápidos" className="mt-7 overflow-hidden rounded-[1.75rem] border border-[#c9ded6] bg-[#f4f8f5] p-4 shadow-[0_18px_45px_rgba(24,68,61,0.08)] sm:p-5">
              <div className="mb-3 flex items-center justify-between px-1">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#47786c]">Explora NUXA</p>
                <span className="hidden text-xs text-[#78938a] sm:inline">Información y recursos</span>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
              <Link 
                href="/novedades"
                className="group flex min-h-[68px] items-center gap-3 rounded-2xl border border-[#d9e8e2] bg-white px-3.5 py-3 text-left text-[#214f48] shadow-sm transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-[#8db7a8] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#548b7b] focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e6f1ec] text-[#3d7969]"><Sparkles className="h-5 w-5" /></span>
                <span className="min-w-0 flex-1"><span className="block text-sm font-bold">Novedades</span><span className="mt-0.5 block text-[11px] text-[#718b82]">Lo nuevo en NUXA</span></span>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#79a293] transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" />
              </Link>

              <Link 
                href="/recursos-gratuitos"
                className="group flex min-h-[68px] items-center gap-3 rounded-2xl border border-[#d9e8e2] bg-white px-3.5 py-3 text-left text-[#214f48] shadow-sm transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-[#8db7a8] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#548b7b] focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf0dc] text-[#6f8051]"><BookOpen className="h-5 w-5" /></span>
                <span className="min-w-0 flex-1"><span className="block text-sm font-bold">Recursos Gratuitos</span><span className="mt-0.5 block text-[11px] text-[#718b82]">Guías para acompañarte</span></span>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#79a293] transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" />
              </Link>

              <a 
                href="#technical-strengths"
                className="group flex min-h-[68px] items-center gap-3 rounded-2xl border border-[#d9e8e2] bg-white px-3.5 py-3 text-left text-[#214f48] shadow-sm transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-[#8db7a8] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#548b7b] focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('technical-strengths')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f8ebd9] text-[#a76d31]"><Cpu className="h-5 w-5" /></span>
                <span className="min-w-0 flex-1"><span className="block text-sm font-bold">Cómo funciona</span><span className="mt-0.5 block text-[11px] text-[#718b82]">Conoce el enfoque</span></span>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#79a293] transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" />
              </a>
              
              <button 
                onClick={() => setIsLegalNoticeOpen(true)}
                className="group flex min-h-[68px] w-full items-center gap-3 rounded-2xl border border-[#d9e8e2] bg-white px-3.5 py-3 text-left text-[#214f48] shadow-sm transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-[#8db7a8] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#548b7b] focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f7e9df] text-[#a76746]"><AlertTriangle className="h-5 w-5" /></span>
                <span className="min-w-0 flex-1"><span className="block text-sm font-bold">Aviso Legal Usuarios</span><span className="mt-0.5 block text-[11px] text-[#718b82]">Información importante</span></span>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#79a293] transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" />
              </button>
              </div>
            </nav>

            </div>

        </div>
      </div>

      {/* Modal para Nota Informativa */}
      <Dialog open={isPdfOpen} onOpenChange={setIsPdfOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] p-0 overflow-hidden">
          <DialogHeader className="p-6 pb-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <DialogTitle className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-lg flex items-center justify-center">
                  <FileText className="w-5 h-5 text-white" />
                </div>
                Nota Informativa - Departament de Salut
              </DialogTitle>
            </div>
          </DialogHeader>
          <div className="overflow-y-auto max-h-[calc(90vh-100px)] bg-white dark:bg-gray-900">
            <div className="relative">
              {/* Recuadro informativo */}
              <div className="sticky top-0 z-10 bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-6 py-4 shadow-lg">
                <div className="flex items-center justify-center gap-3">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-lg">NFlow.Style</span>
                    <span className="text-xl">→</span>
                    <span className="font-bold text-lg">NUXA.life</span>
                  </div>
                </div>
                <p className="text-center text-sm mt-1 opacity-90">
                  NFlow.Style is now NUXA.life
                </p>
              </div>
              
              <img
                src="/nota-departamento-salud.png"
                alt="Nota Informativa del Departament de Salut sobre NUXA.life"
                className="w-full h-auto"
              />
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal Aviso Legal Usuarios */}
      <Dialog open={isLegalNoticeOpen} onOpenChange={setIsLegalNoticeOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden">
          <DialogHeader className="pb-4 border-b border-gray-200 dark:border-gray-700">
            <DialogTitle className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-red-600 rounded-lg flex items-center justify-center">
                <Brain className="w-5 h-5 text-white" />
              </div>
              <div>
                <span>AVISO SOBRE NUXA</span>
                <span className="block text-xs font-normal text-gray-500 dark:text-gray-400">Actualización: enero 2026</span>
              </div>
            </DialogTitle>
          </DialogHeader>
          <div className="overflow-y-auto max-h-[calc(90vh-120px)] p-4 space-y-6 text-gray-700 dark:text-gray-300">
            <p className="leading-relaxed">
              <strong>NUXA</strong> es una plataforma de software de orientación y apoyo emocional, diseñada con fines preventivos e informativos.
            </p>
            
            <p className="leading-relaxed">
              NUXA <strong>no presta asistencia sanitaria</strong>, no constituye una consulta psicológica ni médica, y no sustituye en ningún caso la evaluación, el diagnóstico o el tratamiento por parte de profesionales cualificados.
            </p>
            
            <p className="leading-relaxed">
              La plataforma permite a los usuarios reflexionar, orientarse y acceder a recursos de apoyo emocional, así como interactuar con funcionalidades digitales (texto y voz, como medios de interacción digital) destinadas a mejorar la comprensión del propio estado emocional y facilitar la orientación temprana.
            </p>
            
            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-lg p-4">
              <p className="text-amber-800 dark:text-amber-200 font-medium">
                El uso de NUXA tiene un carácter <strong>no asistencial, no clínico y no terapéutico</strong>.
              </p>
              <p className="text-amber-700 dark:text-amber-300 text-sm mt-2">
                En situaciones de malestar intenso, riesgo para la salud o emergencia, se recomienda acudir a los servicios sanitarios correspondientes o contactar con profesionales de referencia.
              </p>
            </div>
            
            <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3">Uso por empresas, mutuas y entidades</h4>
              <p className="leading-relaxed mb-3">
                NUXA se ofrece a empresas, mutuas, aseguradoras y otras entidades en régimen de licencia o arrendamiento de software.
              </p>
              <p className="leading-relaxed mb-3">
                El licenciante pone a disposición del licenciatario una herramienta digital de orientación y apoyo psicoemocional de carácter preventivo e informativo. El uso de la plataforma no constituye acto sanitario, ni implica la prestación de servicios clínicos, médicos o psicológicos directos por parte del licenciante.
              </p>
              <p className="leading-relaxed">
                La integración de NUXA en programas de bienestar, prevención o apoyo psicosocial no sustituye los circuitos asistenciales propios de cada entidad, ni la intervención profesional cuando esta sea necesaria.
              </p>
            </div>
            
            <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
              <p className="leading-relaxed font-semibold text-gray-800 dark:text-gray-200 text-center italic">
                NUXA actúa exclusivamente como herramienta digital de orientación preventiva.
              </p>
            </div>
            
            <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-4 text-center">
              <p className="font-medium text-gray-800 dark:text-gray-200">
                📋 <strong>Aceptación del aviso</strong>
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                El uso de NUXA implica la aceptación expresa de este aviso y del carácter orientativo, preventivo y no asistencial de la plataforma.
              </p>
            </div>
            
            <div className="text-center pt-2 border-t border-gray-200 dark:border-gray-700">
              <p className="text-xs text-gray-400 dark:text-gray-500">
                Última actualización del aviso: enero 2026
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
