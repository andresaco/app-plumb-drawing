import React, { createContext, useContext, useEffect, useMemo } from 'react';

export type Locale = 'es' | 'en';

export function detectBrowserLocale(): Locale {
  if (typeof navigator === 'undefined') return 'en';
  const primary =
    (Array.isArray(navigator.languages) && navigator.languages.length > 0
      ? navigator.languages[0]
      : navigator.language) || '';
  return primary.toLowerCase().startsWith('es') ? 'es' : 'en';
}

const translations = {
  es: {
    meta: {
      title: 'Plumb — Encaje, proporción e inclinación para dibujo',
      description:
        'Plumb es una herramienta de estudio para encajar ilustraciones y dibujos con rejillas de proporción, diagonales, segmentos de inclinación y recorte.',
    },
    header: {
      about: 'Acerca de',
      aboutTitle: 'Acerca de Plumb',
      loadImage: 'Cargar imagen',
      loadImageShort: 'Imagen',
    },
    toolbar: {
      ariaLabel: 'Herramientas de encaje',
      grid: 'Rejilla',
      inclination: 'Inclinación',
      crop: 'Recortar',
      zoom: 'Zoom',
      framing: 'Encuadre',
      closePanel: 'Cerrar panel',
    },
    canvas: {
      cropFree: 'Libre',
      cancel: 'Cancelar',
      applyCrop: 'Aplicar recorte',
      cropping: 'Recortando...',
      zoomHint: 'Pellizca con dos dedos para hacer zoom · Arrastra para mover',
      fitView: 'Ajustar',
      limitReached: (max: number) =>
        `Máx. ${max} segmentos · Arrastra extremos o borra uno`,
      secondPointHint: 'Toca el 2.º punto para cerrar el segmento',
      secondSegmentHint: 'Traza un 2.º segmento para ver su proporción',
      initialSegmentHint: 'Toca 2 puntos para trazar un segmento',
      undo: 'Deshacer',
      undoTitle: 'Deshacer último segmento',
      clear: 'Borrar',
      clearTitle: 'Eliminar todas las guías',
      proportion: 'Proporción',
      baseLabel: (idx: number) => `Base: S${idx}`,
      baseShort: '1.00× base',
      useAsBaseTitle: (idx: number) => `Usar S${idx} como segmento base (1×)`,
      imageErrorHint:
        'No se pudo mostrar esta imagen. Carga otra fotografía desde tu dispositivo.',
      dropHere: 'Suelta la imagen aquí para encajarla',
      adjustCornerAria: (corner: string) => `Ajustar esquina ${corner}`,
    },
    inspector: {
      gridTitle: 'Rejilla de encaje',
      activeCount: (count: number) => `${count}/3 activas`,
      quadrants: '4 cuadrantes',
      thirds: 'Regla de los tercios',
      diagonals: 'Diagonales',
      on: 'Activa',
      off: 'Inactiva',
      gridColor: 'Color de rejilla',
      opacity: 'Opacidad',
      opacityAria: 'Opacidad de la rejilla',
      weight: 'Grosor',
      weightThin: 'Fina',
      weightMedium: 'Media',
      weightThick: 'Gruesa',
      segmentsTitle: 'Segmentos e inclinación',
      segmentsCount: (count: number, max: number) => `${count}/${max} máx.`,
      segmentsDescription: (max: number) =>
        `Traza hasta ${max} segmentos tocando 2 puntos cada vez para ver inclinaciones y comparar su proporcionalidad entre sí.`,
      activeNeonColor: 'Color chillón activo',
      extendLine: 'Prolongar línea hasta los bordes',
      plumbGuides: 'Guía horizontal y plomada en punto A',
      comparisonTitle: 'Comparativa de proporcionalidad',
      comparisonBase: (idx: number) => `Base: S${idx} (1×)`,
      setAsBase: 'Usar de base',
      baseBadge: '1.00× · Base',
      fitsTimes: (segIdx: number, times: string, baseIdx: number) =>
        `S${segIdx} cabe ${times} veces en S${baseIdx}`,
      segmentName: (idx: number) => `Segmento ${idx}`,
      baseInline: '· Base 1×',
      baseBtn: 'Base',
      baseBtnTitle: 'Establecer como unidad base (1×)',
      hideSegment: 'Ocultar segmento',
      showSegment: 'Mostrar segmento',
      deleteSegment: (idx: number) => `Eliminar segmento ${idx}`,
      deleteSegmentTitle: 'Eliminar este segmento',
      clearAllGuides: (count: number) => `Eliminar todas las guías (${count})`,
      noSegmentsHint:
        'Aún no hay segmentos. Toca dos puntos sobre la imagen para trazar el primero y un segundo para ver su proporción.',
      framingTitle: 'Encuadre y estudio tonal',
      restoreOriginal: 'Restaurar encuadre original',
      monochrome: 'Monocromo',
      mirror: 'Espejo',
      dimImage: 'Atenuar imagen',
      dimImageAria: 'Atenuar imagen de fondo',
      exportPng: 'Descargar imagen con guías',
      exportingPng: 'Generando PNG...',
      switchToLight: 'Cambiar a estudio claro',
      switchToDark: 'Cambiar a estudio oscuro',
    },
    colors: {
      lime: 'Lima eléctrico',
      magenta: 'Magenta neón',
      cyan: 'Cian eléctrico',
      orange: 'Naranja flúor',
      white: 'Blanco',
      gridCyan: 'Cian técnico',
      amber: 'Ámbar',
      black: 'Negro',
    },
    about: {
      subtitle: 'Estudio de encaje y composición',
      close: 'Cerrar',
      closeAria: 'Cerrar y volver al lienzo',
      headline: 'Analizar la composición antes de dar el primer trazo',
      intro:
        'Plumb está pensada para smartphones y tablets colocados junto a tu cuaderno o lienzo, ayudándote a encajar tus dibujos cuando no dispones de la imagen de referencia impresa.',
      purposeHeading: 'Propósito y enfoque',
      purposeP1Before: 'El objetivo de esta aplicación ',
      purposeP1Strong: 'no es ofrecer una herramienta de medición exacta ni milimétrica',
      purposeP1After:
        ', sino entrenar la mirada y facilitar el análisis visual de una imagen mediante recursos sencillos y directos.',
      purposeP2:
        'Apoya tu móvil o tablet junto al soporte donde vas a dibujar: al igual que la plomada o el lápiz alzado en el dibujo tradicional, Plumb te permite recortar el encuadre, activar rejillas, hacer zoom con pellizco y trazar líneas de inclinación para trasladar la estructura con soltura a tu obra.',
      toolsHeading: 'Herramientas de análisis visual',
      pillar1Title: '01. Rejillas de encaje',
      pillar1Body:
        'Cuatro cuadrantes subdivididos en cuartos (mitades de mitades), regla de los tercios y diagonales combinables para situar masas, centros y ritmos generales.',
      pillar2Title: '02. Puntos estratégicos y líneas',
      pillar2Body:
        'Traza segmentos entre dos puntos clave en colores de alto contraste para observar inclinaciones, alineaciones y relaciones espaciales sin distraerte con números innecesarios.',
      pillar3Title: '03. Proporción comparativa',
      pillar3Body:
        'Con un límite de hasta tres segmentos para mantener limpia la imagen, puedes comparar visualmente la relación entre longitudes y elegir cualquier segmento como referencia base.',
      pillar4Title: '04. Encuadre y recorte',
      pillar4Body:
        'Recorta libremente o con proporciones clásicas de formato para eliminar zonas sobrantes y ajustar la composición exacta que vas a dibujar.',
      privacyNote:
        'Todas las imágenes que cargas permanecen únicamente en tu navegador.',
      backToCanvas: 'Volver al lienzo',
    },
    pwa: {
      installShort: 'Instalar',
      installApp: 'Instalar aplicación',
      installOnIOS: 'Instalar en iOS',
      iosModalTitle: 'Instalar Plumb en iPhone / iPad',
      iosStep1Before: '1. Toca el botón ',
      iosStep1Strong: 'Compartir',
      iosStep1After: ' en la barra de Safari.',
      iosStep2Before: '2. Desliza hacia abajo y pulsa ',
      iosStep2Strong: 'Añadir a la pantalla de inicio',
      iosStep2After: '.',
      close: 'Cerrar',
      offlineNotice: 'Sin conexión · Modo local activo',
    },
    uploads: {
      defaultTitle: 'Imagen local',
      category: 'Imagen propia',
      aspectLabel: 'Local',
      studyFocus: 'Referencia cargada desde tu dispositivo',
    },
  },
  en: {
    meta: {
      title: 'Plumb — Drawing Block-In, Proportion & Slope Studio',
      description:
        'Plumb is a visual composition and block-in studio for artists with proportion grids, diagonals, slope segments, and interactive cropping.',
    },
    header: {
      about: 'About',
      aboutTitle: 'About Plumb',
      loadImage: 'Load image',
      loadImageShort: 'Image',
    },
    toolbar: {
      ariaLabel: 'Block-in tools',
      grid: 'Grid',
      inclination: 'Slope',
      crop: 'Crop',
      zoom: 'Zoom',
      framing: 'Framing',
      closePanel: 'Close panel',
    },
    canvas: {
      cropFree: 'Free',
      cancel: 'Cancel',
      applyCrop: 'Apply crop',
      cropping: 'Cropping...',
      zoomHint: 'Pinch with two fingers to zoom · Drag to pan',
      fitView: 'Fit',
      limitReached: (max: number) =>
        `Max ${max} segments · Drag handles or delete one`,
      secondPointHint: 'Tap the 2nd point to complete the segment',
      secondSegmentHint: 'Draw a 2nd segment to compare proportions',
      initialSegmentHint: 'Tap 2 points on the image to place a segment',
      undo: 'Undo',
      undoTitle: 'Undo last segment',
      clear: 'Clear',
      clearTitle: 'Clear all guides',
      proportion: 'Proportion',
      baseLabel: (idx: number) => `Base: S${idx}`,
      baseShort: '1.00× base',
      useAsBaseTitle: (idx: number) => `Use S${idx} as base segment (1×)`,
      imageErrorHint:
        'Could not display this image. Please load another photo from your device.',
      dropHere: 'Drop your image here to start blocking in',
      adjustCornerAria: (corner: string) => `Adjust ${corner} corner`,
    },
    inspector: {
      gridTitle: 'Composition grid',
      activeCount: (count: number) => `${count}/3 active`,
      quadrants: '4 quadrants',
      thirds: 'Rule of thirds',
      diagonals: 'Diagonals',
      on: 'On',
      off: 'Off',
      gridColor: 'Grid color',
      opacity: 'Opacity',
      opacityAria: 'Grid opacity',
      weight: 'Weight',
      weightThin: 'Thin',
      weightMedium: 'Medium',
      weightThick: 'Thick',
      segmentsTitle: 'Segments & slope',
      segmentsCount: (count: number, max: number) => `${count}/${max} max`,
      segmentsDescription: (max: number) =>
        `Draw up to ${max} segments by tapping 2 points each to study slopes and compare their relative proportions.`,
      activeNeonColor: 'Active high-contrast color',
      extendLine: 'Extend line to image edges',
      plumbGuides: 'Horizontal & plumb guide at point A',
      comparisonTitle: 'Proportionality comparison',
      comparisonBase: (idx: number) => `Base: S${idx} (1×)`,
      setAsBase: 'Set as base',
      baseBadge: '1.00× · Base',
      fitsTimes: (segIdx: number, times: string, baseIdx: number) =>
        `S${segIdx} fits ${times} times in S${baseIdx}`,
      segmentName: (idx: number) => `Segment ${idx}`,
      baseInline: '· Base 1×',
      baseBtn: 'Base',
      baseBtnTitle: 'Set as base unit (1×)',
      hideSegment: 'Hide segment',
      showSegment: 'Show segment',
      deleteSegment: (idx: number) => `Delete segment ${idx}`,
      deleteSegmentTitle: 'Delete this segment',
      clearAllGuides: (count: number) => `Clear all guides (${count})`,
      noSegmentsHint:
        'No segments yet. Tap two points on the image to place the first one, and add a second to compare proportions.',
      framingTitle: 'Framing & tonal study',
      restoreOriginal: 'Restore original framing',
      monochrome: 'Monochrome',
      mirror: 'Mirror',
      dimImage: 'Dim image',
      dimImageAria: 'Dim background image',
      exportPng: 'Download image with guides',
      exportingPng: 'Generating PNG...',
      switchToLight: 'Switch to light studio',
      switchToDark: 'Switch to dark studio',
    },
    colors: {
      lime: 'Electric lime',
      magenta: 'Neon magenta',
      cyan: 'Electric cyan',
      orange: 'Fluorescent orange',
      white: 'White',
      gridCyan: 'Technical cyan',
      amber: 'Amber',
      black: 'Black',
    },
    about: {
      subtitle: 'Block-in and composition studio',
      close: 'Close',
      closeAria: 'Close and return to canvas',
      headline: 'Analyze the composition before making the first mark',
      intro:
        'Plumb is designed for smartphones and tablets placed beside your sketchbook or canvas, helping you block in drawings when you do not have a printed reference photo.',
      purposeHeading: 'Purpose and philosophy',
      purposeP1Before: 'This app is ',
      purposeP1Strong: 'not meant to be an exact millimeter measurement tool',
      purposeP1After:
        ', but a simple visual aid to train your eye and analyze an image’s composition clearly.',
      purposeP2:
        'Set your phone or tablet next to your drawing surface: just like a traditional plumb line or sighting with a pencil, Plumb lets you crop your framing, toggle grids, pinch to zoom, and place slope lines so you can transfer structure confidently onto paper.',
      toolsHeading: 'Visual analysis tools',
      pillar1Title: '01. Composition grids',
      pillar1Body:
        'Four quadrants subdivided into quarters (halves of halves), rule of thirds, and combinable diagonals to anchor major masses, centers, and rhythms.',
      pillar2Title: '02. Strategic points & lines',
      pillar2Body:
        'Connect key landmarks with high-contrast lines to see angles, alignments, and spatial relationships without distracting numerical clutter.',
      pillar3Title: '03. Comparative proportion',
      pillar3Body:
        'Capped at three segments to keep your reference photo clean, letting you visually compare lengths and pick any segment as your base unit.',
      pillar4Title: '04. Framing & crop',
      pillar4Body:
        'Crop freely or with classic aspect ratios to remove excess areas and match the exact framing of the drawing you plan to make.',
      privacyNote:
        'All images you load stay 100% private inside your browser.',
      backToCanvas: 'Back to canvas',
    },
    pwa: {
      installShort: 'Install',
      installApp: 'Install app',
      installOnIOS: 'Install on iOS',
      iosModalTitle: 'Install Plumb on iPhone / iPad',
      iosStep1Before: '1. Tap the ',
      iosStep1Strong: 'Share',
      iosStep1After: ' button in the Safari toolbar.',
      iosStep2Before: '2. Scroll down and tap ',
      iosStep2Strong: 'Add to Home Screen',
      iosStep2After: '.',
      close: 'Close',
      offlineNotice: 'Offline · Running locally',
    },
    uploads: {
      defaultTitle: 'Local image',
      category: 'Your image',
      aspectLabel: 'Local',
      studyFocus: 'Reference loaded from your device',
    },
  },
} as const;

export type Translations = (typeof translations)[Locale];

interface I18nContextValue {
  locale: Locale;
  t: Translations;
}

const I18nContext = createContext<I18nContextValue>({
  locale: 'en',
  t: translations.en,
});

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const locale = useMemo(() => detectBrowserLocale(), []);
  const t = translations[locale];

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = t.meta.title;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) {
      desc.setAttribute('content', t.meta.description);
    }
  }, [locale, t]);

  const value = useMemo(() => ({ locale, t }), [locale, t]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}
