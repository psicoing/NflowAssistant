import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { SEOHead } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { EmailCaptureGate } from "@/components/ui/email-capture-gate";
import { Heart, ArrowRight, AlertTriangle, Phone } from "lucide-react";
import { useLocation } from "wouter";

export default function RecursosIntro() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-nflow-dark">
      <EmailCaptureGate source="recursos-gratuitos" />
      <SEOHead
        title="Recursos Gratuitos de Salud Mental - NUXA"
        description="Herramientas gratuitas de salud mental: respiración guiada, registro emocional, evaluaciones profesionales, diario de gratitud y más. Sin registro, sin coste."
        keywords="recursos salud mental gratuitos, bienestar emocional, respiración guiada, grounding, evaluación ansiedad, diario gratitud, NUXA"
        ogTitle="Recursos Gratuitos - NUXA"
        ogDescription="Tu bienestar emocional empieza aquí. Herramientas gratuitas, sin registro, para cualquier persona."
        canonicalUrl="https://nuxa.life/recursos-gratuitos"
      />
      <Header showBanner={false} />
      <main className="pt-16">

        <section className="bg-gradient-to-br from-gray-900 via-emerald-900/20 to-gray-900 py-16 md:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 bg-emerald-500/20 border border-emerald-400/30 rounded-full px-4 py-2 mb-6">
              <Heart className="w-5 h-5 text-emerald-400" />
              <span className="text-emerald-300 font-medium text-sm">100% Gratuito, sin registro</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6">
              Tu bienestar emocional <span className="bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">empieza aquí</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto leading-relaxed mb-4">
              Herramientas prácticas y accesibles para cuidar tu salud mental. 
              Sin coste, sin registro, para cualquier persona.
            </p>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto leading-relaxed mb-10">
              Accede a todas las categorías y herramientas gratuitas concentradas en un mismo espacio, a tu ritmo.
            </p>
            <Button
              onClick={() => setLocation("/sorteo-recursos")}
              className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white px-8 py-4 text-lg rounded-xl"
            >
              Ir directamente a los recursos
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        </section>

        {/* ── HERRAMIENTAS GRATUITAS ── */}
        <section className="py-12 bg-gradient-to-b from-gray-950 to-gray-900">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-white mb-2">🛠️ Herramientas gratuitas</h2>
              <p className="text-gray-400">Sin registro. Sin tarjeta. Úsalas ahora mismo.</p>
            </div>
            <div className="grid md:grid-cols-2 gap-5">
              <a href="/test-bienestar"
                className="group bg-gradient-to-br from-blue-600/20 to-blue-900/20 border border-blue-500/30 hover:border-blue-400/60 rounded-3xl p-7 transition-all hover:scale-[1.02] hover:shadow-xl hover:shadow-blue-500/10 block">
                <div className="text-4xl mb-4">🧠</div>
                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-blue-300 transition-colors">Test de Bienestar Emocional</h3>
                <p className="text-gray-400 text-sm leading-relaxed mb-4">
                  16 preguntas basadas en PHQ-9 y GAD-7. Recibe tu informe personalizado de estado de ánimo y ansiedad en 5 minutos.
                </p>
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-xs bg-blue-500/20 text-blue-300 border border-blue-500/30 px-3 py-1 rounded-full">16 preguntas</span>
                  <span className="text-xs bg-blue-500/20 text-blue-300 border border-blue-500/30 px-3 py-1 rounded-full">5 minutos</span>
                  <span className="text-xs bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-3 py-1 rounded-full">✓ Gratis</span>
                </div>
                <p className="text-blue-400 text-sm font-semibold mt-4 group-hover:translate-x-1 transition-transform inline-block">Empezar el test →</p>
              </a>

              <a href="/calculadora-burnout"
                className="group bg-gradient-to-br from-red-600/15 to-slate-900/50 border border-red-500/25 hover:border-red-400/50 rounded-3xl p-7 transition-all hover:scale-[1.02] hover:shadow-xl hover:shadow-red-500/10 block">
                <div className="text-4xl mb-4">💸</div>
                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-red-300 transition-colors">Calculadora de Burnout</h3>
                <p className="text-gray-400 text-sm leading-relaxed mb-4">
                  Calcula el coste real del burnout en tu empresa: absentismo, presentismo y rotación. Datos para convencer a dirección.
                </p>
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-xs bg-red-500/20 text-red-300 border border-red-500/30 px-3 py-1 rounded-full">Para empresas</span>
                  <span className="text-xs bg-red-500/20 text-red-300 border border-red-500/30 px-3 py-1 rounded-full">10 sectores</span>
                  <span className="text-xs bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-3 py-1 rounded-full">✓ Gratis</span>
                </div>
                <p className="text-red-400 text-sm font-semibold mt-4 group-hover:translate-x-1 transition-transform inline-block">Calcular ahora →</p>
              </a>
            </div>
          </div>
        </section>

        <section className="py-16 bg-gradient-to-b from-gray-900 to-gray-950">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-gradient-to-br from-emerald-500/10 via-teal-500/10 to-cyan-500/10 border border-emerald-500/20 rounded-3xl p-8 md:p-12 text-center">
              <AlertTriangle className="w-10 h-10 text-amber-400 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-white mb-4">Una nota importante</h2>
              <p className="text-gray-300 text-lg leading-relaxed mb-6">
                Estos recursos son herramientas de apoyo y autocuidado. 
                <strong className="text-white"> No sustituyen a un profesional de la salud mental.</strong> Si sientes que necesitas ayuda, 
                no dudes en buscar un psicólogo o contactar con una línea de atención.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  onClick={() => setLocation("/sorteo-recursos")}
                  className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white px-8 py-4 text-lg rounded-xl"
                >
                  Empezar a explorar
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
                <Button
                  onClick={() => window.open("tel:024", "_self")}
                  variant="outline"
                  className="border-amber-500/50 text-amber-300 hover:bg-amber-500/10 px-8 py-4 text-lg rounded-xl"
                >
                  <Phone className="w-5 h-5 mr-2" />
                  Línea 024 (24h)
                </Button>
              </div>
            </div>
          </div>
        </section>

      </main>
      <Footer />
    </div>
  );
}