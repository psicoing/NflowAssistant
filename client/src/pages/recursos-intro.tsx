import { useState } from "react";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { SEOHead } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { EmailCaptureGate } from "@/components/ui/email-capture-gate";
import CrisisSupportModal from "@/components/ui/CrisisSupportModal";
import { useLanguageContext } from "@/components/LanguageProvider";
import { Heart, ArrowRight, AlertTriangle, Globe } from "lucide-react";
import { useLocation } from "wouter";

const globalHelpButtonCopy = {
  es: "Ayuda urgente · Todos los países",
  en: "Crisis support · Worldwide",
  fr: "Aide urgente · Tous les pays",
} as const;

export default function RecursosIntro() {
  const [, setLocation] = useLocation();
  const [crisisModalOpen, setCrisisModalOpen] = useState(false);
  const { currentLanguage } = useLanguageContext();
  const lang = currentLanguage === "en" || currentLanguage === "fr" ? currentLanguage : "es";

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
              className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-semibold px-8 py-4 h-auto text-lg rounded-xl shadow-lg shadow-emerald-500/20"
            >
              Ir directamente a los recursos
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        </section>

        <section className="py-12 md:py-16 bg-gradient-to-b from-gray-900 to-gray-950">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-gradient-to-br from-emerald-500/10 via-teal-500/10 to-cyan-500/10 border border-emerald-500/20 rounded-3xl p-8 md:p-12 text-center">
              <AlertTriangle className="w-10 h-10 text-amber-400 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-white mb-4">Una nota importante</h2>
              <p className="text-gray-300 text-lg leading-relaxed mb-8">
                Estos recursos son herramientas de apoyo y autocuidado. 
                <strong className="text-white"> No sustituyen a un profesional de la salud mental.</strong> Si sientes que necesitas ayuda, 
                no dudes en buscar un psicólogo o contactar con una línea de atención.
              </p>
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => setCrisisModalOpen(true)}
                  className="inline-flex items-center justify-center gap-2.5 bg-amber-400 hover:bg-amber-300 text-gray-950 font-semibold px-8 py-4 text-lg rounded-xl shadow-lg shadow-amber-500/20 transition-colors cursor-pointer"
                  data-testid="button-global-crisis-help"
                >
                  <Globe className="w-5 h-5" />
                  {globalHelpButtonCopy[lang]}
                </button>
              </div>
            </div>
          </div>
        </section>

      </main>
      <Footer />
      <CrisisSupportModal
        open={crisisModalOpen}
        onClose={() => setCrisisModalOpen(false)}
      />
    </div>
  );
}