import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Grid3x3,
  SlidersHorizontal,
  X,
  ImagePlus,
  Crosshair,
} from 'lucide-react';
import { BUILT_IN_STUDIES } from './data/referenceStudies';
import {
  AppSection,
  CanvasToolMode,
  GridConfig,
  ImageAdjustments,
  InclinationLine,
  MAX_INCLINATION_LINES,
  NormalizedPoint,
  ReferenceItem,
  VIVID_LINE_COLORS,
} from './types/encaje';
import { StudioCanvas } from './components/StudioCanvas';
import { InspectorSection, ToolInspector } from './components/ToolInspector';
import { ReferenceGallery } from './components/ReferenceGallery';
import { KotlinComposeBlueprint } from './components/KotlinComposeBlueprint';
import { exportAnnotatedPng } from './utils/exportCanvas';

const STORAGE_KEY_PREFS = 'encaje_studio_prefs_v1';

interface StoredPrefs {
  grid: GridConfig;
  activeLineColor: string;
  defaultExtended: boolean;
  defaultShowGuides: boolean;
  isDark: boolean;
}

const DEFAULT_GRID: GridConfig = {
  quadrants: true,
  thirds: false,
  diagonals: false,
  color: '#FFFFFF',
  opacity: 0.65,
  strokeWeight: 'medium',
};

function loadInitialPrefs(): StoredPrefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PREFS);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredPrefs>;
      return {
        grid: { ...DEFAULT_GRID, ...(parsed.grid ?? {}) },
        activeLineColor: parsed.activeLineColor || VIVID_LINE_COLORS[0].hex,
        defaultExtended:
          typeof parsed.defaultExtended === 'boolean' ? parsed.defaultExtended : true,
        defaultShowGuides:
          typeof parsed.defaultShowGuides === 'boolean' ? parsed.defaultShowGuides : false,
        isDark: typeof parsed.isDark === 'boolean' ? parsed.isDark : true,
      };
    }
  } catch {
    // Ignore storage errors in restricted contexts
  }
  return {
    grid: DEFAULT_GRID,
    activeLineColor: VIVID_LINE_COLORS[0].hex,
    defaultExtended: true,
    defaultShowGuides: false,
    isDark: true,
  };
}

function buildInitialLines(study: ReferenceItem, color: string, extended: boolean, showGuides: boolean): InclinationLine[] {
  if (!study.suggestedLine) return [];
  return [
    {
      id: `line-initial-${study.id}`,
      label: study.suggestedLine.label,
      start: study.suggestedLine.start,
      end: study.suggestedLine.end,
      color,
      extended,
      showGuides,
      visible: true,
    },
  ];
}

export default function App() {
  const initialPrefs = loadInitialPrefs();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [section, setSection] = useState<AppSection>('studio');
  const [isDark, setIsDark] = useState<boolean>(initialPrefs.isDark);

  const [references, setReferences] = useState<ReferenceItem[]>(BUILT_IN_STUDIES);
  const [activeRefId, setActiveRefId] = useState<string>(BUILT_IN_STUDIES[0].id);

  const [grid, setGrid] = useState<GridConfig>(initialPrefs.grid);
  const [activeLineColor, setActiveLineColor] = useState<string>(
    initialPrefs.activeLineColor
  );
  const [defaultExtended, setDefaultExtended] = useState<boolean>(
    initialPrefs.defaultExtended
  );
  const [defaultShowGuides, setDefaultShowGuides] = useState<boolean>(
    initialPrefs.defaultShowGuides
  );

  const [lines, setLines] = useState<InclinationLine[]>(() =>
    buildInitialLines(
      BUILT_IN_STUDIES[0],
      initialPrefs.activeLineColor,
      initialPrefs.defaultExtended,
      initialPrefs.defaultShowGuides
    )
  );
  const [selectedLineId, setSelectedLineId] = useState<string | null>(null);
  const [baseLineId, setBaseLineId] = useState<string | null>(null);
  const [toolMode, setToolMode] = useState<CanvasToolMode>('inclination');

  const [adjustments, setAdjustments] = useState<ImageAdjustments>({
    grayscale: false,
    flipX: false,
    dim: 0,
  });

  const [naturalSize, setNaturalSize] = useState<{ width: number; height: number }>({
    width: 1200,
    height: 1600,
  });

  const [mobileSheet, setMobileSheet] = useState<Exclude<InspectorSection, 'all'> | null>(
    null
  );
  const [isExporting, setIsExporting] = useState(false);

  // Sync Tailwind v4 dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  // Persist user studio preferences
  useEffect(() => {
    try {
      const prefs: StoredPrefs = {
        grid,
        activeLineColor,
        defaultExtended,
        defaultShowGuides,
        isDark,
      };
      localStorage.setItem(STORAGE_KEY_PREFS, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota errors
    }
  }, [grid, activeLineColor, defaultExtended, defaultShowGuides, isDark]);

  // Revoke object URLs on unmount if any user images exist
  const objectUrlsRef = useRef<string[]>([]);
  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const activeReference =
    references.find((r) => r.id === activeRefId) ?? references[0];

  const handleLoadImageFile = useCallback(
    (file: File) => {
      const objectUrl = URL.createObjectURL(file);
      objectUrlsRef.current.push(objectUrl);

      const cleanTitle = file.name.replace(/\.[^/.]+$/, '') || 'Imagen local';
      const newRef: ReferenceItem = {
        id: `user-${Date.now()}`,
        title: cleanTitle,
        category: 'Imagen propia',
        aspectLabel: 'Local',
        studyFocus: 'Referencia cargada desde tu dispositivo',
        src: objectUrl,
        isUserUpload: true,
      };

      setReferences((prev) => [newRef, ...prev]);
      setActiveRefId(newRef.id);
      setLines([]);
      setSelectedLineId(null);
      setSection('studio');
      setToolMode('inclination');
    },
    []
  );

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      handleLoadImageFile(file);
    }
    e.target.value = '';
  };

  const handleTriggerUpload = () => {
    fileInputRef.current?.click();
  };

  const handleSelectReference = (item: ReferenceItem) => {
    setActiveRefId(item.id);
    setSelectedLineId(null);
    setLines(
      buildInitialLines(item, activeLineColor, defaultExtended, defaultShowGuides)
    );
    setSection('studio');
  };

  const handleDeleteUserReference = (id: string) => {
    setReferences((prev) => {
      const next = prev.filter((item) => item.id !== id);
      if (activeRefId === id && next.length > 0) {
        setActiveRefId(next[0].id);
        setLines(
          buildInitialLines(next[0], activeLineColor, defaultExtended, defaultShowGuides)
        );
      }
      return next;
    });
  };

  const effectiveBaseLineId =
    lines.find((l) => l.id === baseLineId)?.id ?? lines[0]?.id ?? null;

  const handleAddLine = useCallback(
    (start: NormalizedPoint, end: NormalizedPoint) => {
      setLines((prev) => {
        if (prev.length >= MAX_INCLINATION_LINES) return prev;
        const usedColors = new Set(prev.map((l) => l.color.toLowerCase()));
        let chosenColor = activeLineColor;
        if (usedColors.has(chosenColor.toLowerCase())) {
          const unused = VIVID_LINE_COLORS.find(
            (swatch) => !usedColors.has(swatch.hex.toLowerCase())
          );
          if (unused) {
            chosenColor = unused.hex;
          }
        }
        const index = prev.length + 1;
        const newLine: InclinationLine = {
          id: `line-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          label: `Segmento ${index}`,
          start,
          end,
          color: chosenColor,
          extended: defaultExtended,
          showGuides: defaultShowGuides,
          visible: true,
        };
        setSelectedLineId(newLine.id);
        return [...prev, newLine];
      });
    },
    [activeLineColor, defaultExtended, defaultShowGuides]
  );

  const handleUpdateLinePoint = useCallback(
    (lineId: string, endpoint: 'start' | 'end', point: NormalizedPoint) => {
      setLines((prev) =>
        prev.map((line) =>
          line.id === lineId ? { ...line, [endpoint]: point } : line
        )
      );
    },
    []
  );

  const handleActiveLineColorChange = (hex: string) => {
    setActiveLineColor(hex);
    if (selectedLineId) {
      setLines((prev) =>
        prev.map((l) => (l.id === selectedLineId ? { ...l, color: hex } : l))
      );
    }
  };

  const handleDefaultExtendedChange = (val: boolean) => {
    setDefaultExtended(val);
    setLines((prev) => prev.map((l) => ({ ...l, extended: val })));
  };

  const handleDefaultShowGuidesChange = (val: boolean) => {
    setDefaultShowGuides(val);
    setLines((prev) => prev.map((l) => ({ ...l, showGuides: val })));
  };

  const handleToggleLineVisibility = (id: string) => {
    setLines((prev) =>
      prev.map((line) =>
        line.id === id ? { ...line, visible: !line.visible } : line
      )
    );
  };

  const handleDeleteLine = useCallback((id: string) => {
    setLines((prev) => prev.filter((line) => line.id !== id));
    setSelectedLineId((prev) => (prev === id ? null : prev));
  }, []);

  const handleUndoLastLine = useCallback(() => {
    setLines((prev) => {
      if (prev.length === 0) return prev;
      const removed = prev[prev.length - 1];
      setSelectedLineId((sel) => (sel === removed.id ? null : sel));
      return prev.slice(0, -1);
    });
  }, []);

  const handleClearLines = useCallback(() => {
    setLines([]);
    setSelectedLineId(null);
  }, []);

  const handleExportPng = async () => {
    setIsExporting(true);
    try {
      await exportAnnotatedPng(
        activeReference.src,
        activeReference.title,
        grid,
        lines,
        adjustments
      );
    } finally {
      setIsExporting(false);
    }
  };

  const navItems: { id: AppSection; label: string }[] = [
    { id: 'studio', label: 'Lienzo' },
    { id: 'gallery', label: 'Referencias' },
    { id: 'android', label: 'Código' },
  ];

  const inspectorProps = {
    grid,
    lines,
    activeLineColor,
    defaultExtended,
    defaultShowGuides,
    adjustments,
    naturalSize,
    selectedLineId,
    baseLineId: effectiveBaseLineId,
    isDark,
    isExporting,
    onGridChange: setGrid,
    onActiveLineColorChange: handleActiveLineColorChange,
    onDefaultExtendedChange: handleDefaultExtendedChange,
    onDefaultShowGuidesChange: handleDefaultShowGuidesChange,
    onToggleLineVisibility: handleToggleLineVisibility,
    onDeleteLine: handleDeleteLine,
    onClearLines: handleClearLines,
    onSelectLine: setSelectedLineId,
    onSetBaseLineId: setBaseLineId,
    onAdjustmentsChange: setAdjustments,
    onToggleTheme: () => setIsDark((prev) => !prev),
    onExportPng: handleExportPng,
  };

  return (
    <div className="h-dvh w-full flex flex-col overflow-hidden bg-[#F6F6F4] text-[#141416] dark:bg-[#0E0E10] dark:text-[#F4F4F5]">
      {/* Hidden native image file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileInputChange}
        className="hidden"
      />

      {/* TOP BAR CONTRACT: 3 clean zones separated by gap-8 */}
      <header className="h-[54px] shrink-0 z-30 flex items-center justify-between gap-4 md:gap-8 px-4 md:px-6 bg-white/95 dark:bg-[#121215]/95 backdrop-blur-md border-b border-black/8 dark:border-white/8">
        {/* Zone 1: Brand mark & wordmark */}
        <button
          type="button"
          onClick={() => setSection('studio')}
          className="font-display text-lg font-bold tracking-tight text-[#141416] dark:text-white flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="w-5 h-5 shrink-0"
            aria-hidden="true"
          >
            <line
              x1="12"
              y1="2"
              x2="12"
              y2="9"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <circle cx="12" cy="3.2" r="1.4" fill="currentColor" />
            <path
              d="M7.6 10.6C7.6 9.7 8.3 9 9.2 9H14.8C15.7 9 16.4 9.7 16.4 10.6L12.7 21.3C12.5 22 11.5 22 11.3 21.3L7.6 10.6Z"
              className="fill-[#141416] dark:fill-[#CCFF00]"
            />
            <line
              x1="8.7"
              y1="11.8"
              x2="15.3"
              y2="11.8"
              className="stroke-white dark:stroke-[#0E0E10]"
              strokeWidth="1.3"
            />
          </svg>
          <span>Plumb</span>
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Navegación principal"
          className="flex items-center gap-4 sm:gap-6 text-xs sm:text-sm font-medium"
        >
          {navItems.map((item) => {
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSection(item.id);
                  setMobileSheet(null);
                }}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'text-[#141416] dark:text-white'
                    : 'text-[#6B6B73] dark:text-[#8E8E98] hover:text-[#141416] dark:hover:text-white'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[15px] h-[2px] bg-[#141416] dark:bg-[#CCFF00]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={handleTriggerUpload}
            className="min-h-[36px] px-3.5 sm:px-4 py-1.5 rounded-lg bg-[#141416] text-white dark:bg-[#CCFF00] dark:text-[#0E0E10] text-xs font-semibold flex items-center gap-1.5 hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ImagePlus className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Cargar imagen</span>
            <span className="sm:hidden">Imagen</span>
          </button>
        </div>
      </header>

      {/* MAIN CONTENT REGION */}
      {section === 'studio' && (
        <main className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
          {/* Primary Dominant Studio Canvas */}
          <div className="flex-1 min-h-0 flex flex-col relative">
            <StudioCanvas
              imageSrc={activeReference.src}
              imageTitle={activeReference.title}
              grid={grid}
              lines={lines}
              activeLineColor={activeLineColor}
              defaultExtended={defaultExtended}
              defaultShowGuides={defaultShowGuides}
              adjustments={adjustments}
              toolMode={toolMode}
              selectedLineId={selectedLineId}
              baseLineId={effectiveBaseLineId}
              onToolModeChange={setToolMode}
              onAddLine={handleAddLine}
              onUpdateLinePoint={handleUpdateLinePoint}
              onSelectLine={setSelectedLineId}
              onSetBaseLineId={setBaseLineId}
              onUndoLastLine={handleUndoLastLine}
              onDeleteLine={handleDeleteLine}
              onClearLines={handleClearLines}
              onImageDrop={handleLoadImageFile}
              onNaturalSizeChange={setNaturalSize}
            />
          </div>

          {/* Desktop Right-Hand Precision Inspector */}
          <aside
            aria-label="Herramientas de encaje"
            className="hidden lg:block w-[328px] shrink-0 h-full overflow-y-auto bg-white dark:bg-[#141417] border-l border-black/8 dark:border-white/8"
          >
            <ToolInspector {...inspectorProps} section="all" />
          </aside>

          {/* Mobile Compact Thumb-Zone Bottom Bar (<= 15% total sticky chrome with top bar) */}
          <div className="lg:hidden h-[56px] shrink-0 z-30 grid grid-cols-3 bg-white/95 dark:bg-[#121215]/95 backdrop-blur-md border-t border-black/8 dark:border-white/8">
            <button
              type="button"
              onClick={() =>
                setMobileSheet((prev) => (prev === 'grid' ? null : 'grid'))
              }
              className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
                mobileSheet === 'grid' ||
                grid.quadrants ||
                grid.thirds ||
                grid.diagonals
                  ? 'text-[#141416] dark:text-[#CCFF00]'
                  : 'text-[#6B6B73] dark:text-[#8E8E98]'
              }`}
            >
              <Grid3x3 className="w-5 h-5" />
              <span>Rejilla</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setMobileSheet((prev) =>
                  prev === 'inclination' ? null : 'inclination'
                )
              }
              className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
                mobileSheet === 'inclination' || lines.length > 0
                  ? 'text-[#141416] dark:text-[#CCFF00]'
                  : 'text-[#6B6B73] dark:text-[#8E8E98]'
              }`}
            >
              <Crosshair className="w-5 h-5" />
              <span>Inclinación</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setMobileSheet((prev) => (prev === 'view' ? null : 'view'))
              }
              className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
                mobileSheet === 'view'
                  ? 'text-[#141416] dark:text-[#CCFF00]'
                  : 'text-[#6B6B73] dark:text-[#8E8E98]'
              }`}
            >
              <SlidersHorizontal className="w-5 h-5" />
              <span>Vista</span>
            </button>
          </div>

          {/* Mobile Bottom Sheet Drawer */}
          {mobileSheet && (
            <div
              className="lg:hidden fixed inset-0 z-40 flex flex-col justify-end bg-black/50 backdrop-blur-[2px]"
              onClick={() => setMobileSheet(null)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-h-[75dvh] rounded-t-3xl bg-white dark:bg-[#141417] border-t border-black/10 dark:border-white/10 overflow-hidden flex flex-col shadow-2xl"
              >
                <div className="flex items-center justify-between px-5 pt-3 pb-1 shrink-0">
                  <div className="w-9" aria-hidden="true" />
                  <div className="w-10 h-1 rounded-full bg-black/15 dark:bg-white/20" />
                  <button
                    type="button"
                    onClick={() => setMobileSheet(null)}
                    aria-label="Cerrar panel"
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[#6B6B73] dark:text-[#A1A1AA] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="overflow-y-auto pb-6">
                  <ToolInspector {...inspectorProps} section={mobileSheet} />
                </div>
              </div>
            </div>
          )}
        </main>
      )}

      {section === 'gallery' && (
        <ReferenceGallery
          references={references}
          activeId={activeReference.id}
          onSelectReference={handleSelectReference}
          onDeleteUserReference={handleDeleteUserReference}
          onTriggerUpload={handleTriggerUpload}
        />
      )}

      {section === 'android' && <KotlinComposeBlueprint />}
    </div>
  );
}
