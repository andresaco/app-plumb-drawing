import React, { useEffect } from 'react';
import { ArrowLeft, X } from 'lucide-react';

interface AboutPanelProps {
  onClose: () => void;
}

export const AboutPanel: React.FC<AboutPanelProps> = ({ onClose }) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div className="flex-1 overflow-y-auto bg-[#F6F6F4] dark:bg-[#0E0E10]">
      <div className="max-w-4xl mx-auto px-6 py-10 md:py-16 space-y-12">
        {/* Editorial Intro + Close Action */}
        <header className="space-y-4 border-b border-black/10 dark:border-white/10 pb-10">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-xs text-[#6B6B73] dark:text-[#8E8E98]">
              <span>Plumb</span>
              <span aria-hidden="true">·</span>
              <span>Estudio de encaje y composición</span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar y volver al lienzo"
              className="min-h-[40px] px-3.5 py-2 rounded-xl border border-black/12 dark:border-white/12 text-xs font-medium text-[#3F3F46] dark:text-[#D4D4D8] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>Cerrar</span>
            </button>
          </div>

          <h1 className="font-display text-3xl md:text-5xl font-semibold tracking-tight text-balance max-w-2xl">
            Analizar la composición antes de dar el primer trazo
          </h1>

          <p className="text-base md:text-lg text-[#3F3F46] dark:text-[#D4D4D8] leading-relaxed max-w-2xl">
            Plumb está pensada para smartphones y tablets colocados junto a tu cuaderno o lienzo, ayudándote a encajar tus dibujos cuando no dispones de la imagen de referencia impresa.
          </p>
        </header>

        {/* Core Clarification: Observation over Exact Measurement */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 pb-10 border-b border-black/10 dark:border-white/10">
          <div className="md:col-span-4">
            <h2 className="font-display text-lg font-semibold tracking-tight">
              Propósito y enfoque
            </h2>
          </div>

          <div className="md:col-span-8 space-y-4 text-sm md:text-base text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
            <p>
              El objetivo de esta aplicación <strong className="font-semibold text-[#141416] dark:text-white">no es ofrecer una herramienta de medición exacta ni milimétrica</strong>, sino entrenar la mirada y facilitar el análisis visual de una imagen mediante recursos sencillos y directos.
            </p>
            <p>
              Apoya tu móvil o tablet junto al soporte donde vas a dibujar: al igual que la plomada o el lápiz alzado en el dibujo tradicional, Plumb te permite recortar el encuadre, activar rejillas, hacer zoom con pellizco y trazar líneas de inclinación para trasladar la estructura con soltura a tu obra.
            </p>
          </div>
        </section>

        {/* Four Simple Pillars */}
        <section className="space-y-6 pb-10 border-b border-black/10 dark:border-white/10">
          <h2 className="font-display text-lg font-semibold tracking-tight">
            Herramientas de análisis visual
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            <div className="space-y-2">
              <h3 className="text-sm font-semibold tracking-tight text-[#141416] dark:text-white">
                01. Rejillas de encaje
              </h3>
              <p className="text-sm text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
                Cuatro cuadrantes subdivididos en cuartos (mitades de mitades), regla de los tercios y diagonales combinables para situar masas, centros y ritmos generales.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold tracking-tight text-[#141416] dark:text-white">
                02. Puntos estratégicos y líneas
              </h3>
              <p className="text-sm text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
                Traza segmentos entre dos puntos clave en colores de alto contraste para observar inclinaciones, alineaciones y relaciones espaciales sin distraerte con números innecesarios.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold tracking-tight text-[#141416] dark:text-white">
                03. Proporción comparativa
              </h3>
              <p className="text-sm text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
                Con un límite de hasta tres segmentos para mantener limpia la imagen, puedes comparar visualmente la relación entre longitudes y elegir cualquier segmento como referencia base.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold tracking-tight text-[#141416] dark:text-white">
                04. Encuadre y recorte
              </h3>
              <p className="text-sm text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
                Recorta libremente o con proporciones clásicas de formato para eliminar zonas sobrantes y ajustar la composición exacta que vas a dibujar.
              </p>
            </div>
          </div>
        </section>

        {/* Action Footer */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-[#6B6B73] dark:text-[#8E8E98]">
            Todas las imágenes que cargas permanecen únicamente en tu navegador.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#141416] text-white dark:bg-[#CCFF00] dark:text-[#0E0E10] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90 transition-opacity whitespace-nowrap self-start sm:self-auto cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver al lienzo</span>
          </button>
        </div>
      </div>
    </div>
  );
};
