import { Activity, Calendar, Heart, Sparkles, Star, Target } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import "./_group.css";

// Source extraction: client/src/pages/recursos.tsx, main-view heading,
// streak and first six tool cards (lines 3250–3412 at extraction).
// Intentionally isolates this existing catalogue, not the full page.
// Storage, router, header/footer and all effects are excluded.
// The source's persisted streak is represented by the initial empty state.
export function Current() {
  const streak = 0;
  return (
    <div className="resources-extracted min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50">
      <main className="pt-24 pb-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-orange-500 to-pink-500 text-white px-6 py-2 rounded-full mb-4">
              <Target className="w-5 h-5" />
              <span className="font-semibold">Recursos 100% Gratuitos</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Tu bienestar emocional, cada día
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Ejercicios, evaluaciones y contenido profesional sin costo. Todo funciona directamente en tu navegador, sin necesidad de registro.
            </p>
          </div>
          <Card className="mb-8 p-6 bg-gradient-to-r from-orange-50 to-amber-50 border-orange-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-orange-500 rounded-full flex items-center justify-center">
                  <Calendar className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">Tu Racha Diaria</h3>
                  <p className="text-gray-600">Días consecutivos cuidando tu salud mental</p>
                </div>
              </div>
              <div className="text-center">
                <div className="flex items-center space-x-2">
                  <span className="text-3xl">🔥</span>
                  <span className="text-4xl font-bold text-orange-600">{streak}</span>
                </div>
                <p className="text-sm text-gray-600">días de racha</p>
              </div>
            </div>
          </Card>
          <div className="grid md:grid-cols-2 gap-6 mb-12">
            <Card className="p-8 hover:shadow-xl transition-all cursor-pointer bg-gradient-to-br from-orange-50 to-pink-50 border-orange-100">
              <Heart className="w-12 h-12 text-orange-500 mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Registro Emocional</h3>
              <p className="text-gray-600 mb-4">Reflexiona sobre cómo te sientes hoy. Tus registros se guardan en este navegador para tu seguimiento personal.</p>
              <Badge className="bg-orange-100 text-orange-700 border-orange-200">30 segundos</Badge>
            </Card>
            <Card className="p-8 hover:shadow-xl transition-all cursor-pointer bg-gradient-to-br from-purple-50 to-pink-50 border-purple-100">
              <Sparkles className="w-12 h-12 text-purple-500 mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Afirmación del Día</h3>
              <p className="text-gray-600 mb-4">Comienza tu día con una afirmación positiva que fortalecerá tu bienestar emocional.</p>
              <Badge className="bg-purple-100 text-purple-700 border-purple-200">1 minuto</Badge>
            </Card>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            <Card className="p-6 hover:shadow-xl transition-all cursor-pointer bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-100">
              <Calendar className="w-10 h-10 text-blue-500 mb-3" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">Historial Emocional</h3>
              <p className="text-gray-600 text-sm mb-3">Visualiza tus emociones en un calendario mensual con emojis</p>
              <Badge className="bg-blue-100 text-blue-700 border-blue-200">📅 Calendario</Badge>
            </Card>
            <Card className="p-6 hover:shadow-xl transition-all cursor-pointer bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-100">
              <Target className="w-10 h-10 text-indigo-500 mb-3" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">Rueda de Emociones</h3>
              <p className="text-gray-600 text-sm mb-3">Identifica con precisión lo que sientes con la rueda de Plutchik</p>
              <Badge className="bg-indigo-100 text-indigo-700 border-indigo-200">🎯 24 emociones</Badge>
            </Card>
            <Card className="p-6 hover:shadow-xl transition-all cursor-pointer bg-gradient-to-br from-teal-50 to-cyan-50 border-teal-100">
              <Activity className="w-10 h-10 text-teal-500 mb-3" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">Respiración Guiada</h3>
              <p className="text-gray-600 text-sm mb-3">Ejercicios animados de respiración para reducir el estrés</p>
              <Badge className="bg-teal-100 text-teal-700 border-teal-200">🌬️ 3 técnicas</Badge>
            </Card>
            <Card className="p-6 hover:shadow-xl transition-all cursor-pointer bg-gradient-to-br from-amber-50 to-orange-50 border-amber-100">
              <Star className="w-10 h-10 text-amber-500 mb-3" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">Diario de Gratitud</h3>
              <p className="text-gray-600 text-sm mb-3">Escribe 3 cosas positivas del día para mejorar tu bienestar</p>
              <Badge className="bg-amber-100 text-amber-700 border-amber-200">🙏 Diario</Badge>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
