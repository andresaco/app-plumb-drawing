import React from 'react';
import {
  Download,
  Eye,
  EyeOff,
  FlipHorizontal2,
  Grid2x2,
  Grid3x3,
  Moon,
  RotateCcw,
  Sun,
  Trash2,
  Contrast,
} from 'lucide-react';
import {
  GRID_COLOR_OPTIONS,
  GridConfig,
  GridStrokeWeight,
  ImageAdjustments,
  InclinationLine,
  MAX_INCLINATION_LINES,
  VIVID_LINE_COLORS,
  calculateSegmentLength,
  formatProportionFraction,
} from '../types/encaje';
import { useI18n } from '../i18n';
import { PWAInstallButton } from './PWAInstallButton';

export type InspectorSection = 'all' | 'grid' | 'inclination' | 'view';

interface ToolInspectorProps {
  section?: InspectorSection;
  grid: GridConfig;
  lines: InclinationLine[];
  activeLineColor: string;
  defaultExtended: boolean;
  defaultShowGuides: boolean;
  adjustments: ImageAdjustments;
  naturalSize: { width: number; height: number };
  selectedLineId: string | null;
  baseLineId: string | null;
  hasCropHistory: boolean;
  isDark: boolean;
  isExporting: boolean;
  onGridChange: (next: GridConfig) => void;
  onActiveLineColorChange: (hex: string) => void;
  onDefaultExtendedChange: (val: boolean) => void;
  onDefaultShowGuidesChange: (val: boolean) => void;
  onToggleLineVisibility: (id: string) => void;
  onDeleteLine: (id: string) => void;
  onClearLines: () => void;
  onSelectLine: (id: string | null) => void;
  onSetBaseLineId: (id: string) => void;
  onAdjustmentsChange: (next: ImageAdjustments) => void;
  onRestoreOriginalImage: () => void;
  onToggleTheme: () => void;
  onExportPng: () => void;
}

const DiagonalIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.7}
    strokeLinecap="round"
    className={className}
    aria-hidden="true"
  >
    <rect x="3" y="3" width="14" height="14" rx="2" strokeOpacity={0.45} />
    <line x1="3.5" y1="3.5" x2="16.5" y2="16.5" />
    <line x1="16.5" y1="3.5" x2="3.5" y2="16.5" />
  </svg>
);

export const ToolInspector: React.FC<ToolInspectorProps> = ({
  section = 'all',
  grid,
  lines,
  activeLineColor,
  defaultExtended,
  defaultShowGuides,
  adjustments,
  naturalSize,
  selectedLineId,
  baseLineId,
  hasCropHistory,
  isDark,
  isExporting,
  onGridChange,
  onActiveLineColorChange,
  onDefaultExtendedChange,
  onDefaultShowGuidesChange,
  onToggleLineVisibility,
  onDeleteLine,
  onClearLines,
  onSelectLine,
  onSetBaseLineId,
  onAdjustmentsChange,
  onRestoreOriginalImage,
  onToggleTheme,
  onExportPng,
}) => {
  const { t } = useI18n();
  const showGrid = section === 'all' || section === 'grid';
  const showInclination = section === 'all' || section === 'inclination';
  const showView = section === 'all' || section === 'view';

  const strokeWeights: { id: GridStrokeWeight; label: string }[] = [
    { id: 'thin', label: t.inspector.weightThin },
    { id: 'medium', label: t.inspector.weightMedium },
    { id: 'thick', label: t.inspector.weightThick },
  ];

  const getGridColorLabel = (id: string, fallback: string) => {
    switch (id) {
      case 'white':
        return t.colors.white;
      case 'cyan':
        return t.colors.gridCyan;
      case 'amber':
        return t.colors.amber;
      case 'black':
        return t.colors.black;
      default:
        return fallback;
    }
  };

  const getVividColorLabel = (id: string, fallback: string) => {
    switch (id) {
      case 'lime':
        return t.colors.lime;
      case 'magenta':
        return t.colors.magenta;
      case 'cyan':
        return t.colors.cyan;
      case 'orange':
        return t.colors.orange;
      default:
        return fallback;
    }
  };

  return (
    <div className="divide-y divide-black/8 dark:divide-white/8 text-[#141416] dark:text-[#F4F4F5]">
      {/* SECTION 1: COMPOSITION GRID */}
      {showGrid && (
        <section className="p-5 space-y-4">
          <div className="flex items-baseline justify-between">
            <h2 className="text-sm font-semibold tracking-tight">
              {t.inspector.gridTitle}
            </h2>
            <span className="text-xs text-[#6B6B73] dark:text-[#8E8E98] font-mono tabular-nums">
              {t.inspector.activeCount(
                [grid.quadrants, grid.thirds, grid.diagonals].filter(Boolean).length
              )}
            </span>
          </div>

          <div className="space-y-2">
            {/* 4 Quadrants */}
            <button
              type="button"
              onClick={() => onGridChange({ ...grid, quadrants: !grid.quadrants })}
              aria-pressed={grid.quadrants}
              className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center justify-between text-left transition-colors cursor-pointer ${
                grid.quadrants
                  ? 'bg-[#141416] text-white dark:bg-[#24242A] dark:text-white'
                  : 'bg-black/[0.03] dark:bg-white/[0.03] text-[#3F3F46] dark:text-[#B4B4BE] hover:bg-black/[0.06] dark:hover:bg-white/[0.06]'
              }`}
            >
              <span className="flex items-center gap-3 text-sm font-medium">
                <Grid2x2 className="w-4 h-4 shrink-0" />
                <span>{t.inspector.quadrants}</span>
              </span>
              <span
                className={`text-xs font-medium ${
                  grid.quadrants
                    ? 'text-[#CCFF00]'
                    : 'text-[#71717A] dark:text-[#71717A]'
                }`}
              >
                {grid.quadrants ? t.inspector.on : t.inspector.off}
              </span>
            </button>

            {/* Rule of Thirds */}
            <button
              type="button"
              onClick={() => onGridChange({ ...grid, thirds: !grid.thirds })}
              aria-pressed={grid.thirds}
              className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center justify-between text-left transition-colors cursor-pointer ${
                grid.thirds
                  ? 'bg-[#141416] text-white dark:bg-[#24242A] dark:text-white'
                  : 'bg-black/[0.03] dark:bg-white/[0.03] text-[#3F3F46] dark:text-[#B4B4BE] hover:bg-black/[0.06] dark:hover:bg-white/[0.06]'
              }`}
            >
              <span className="flex items-center gap-3 text-sm font-medium">
                <Grid3x3 className="w-4 h-4 shrink-0" />
                <span>{t.inspector.thirds}</span>
              </span>
              <span
                className={`text-xs font-medium ${
                  grid.thirds
                    ? 'text-[#CCFF00]'
                    : 'text-[#71717A] dark:text-[#71717A]'
                }`}
              >
                {grid.thirds ? t.inspector.on : t.inspector.off}
              </span>
            </button>

            {/* Diagonals */}
            <button
              type="button"
              onClick={() => onGridChange({ ...grid, diagonals: !grid.diagonals })}
              aria-pressed={grid.diagonals}
              className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center justify-between text-left transition-colors cursor-pointer ${
                grid.diagonals
                  ? 'bg-[#141416] text-white dark:bg-[#24242A] dark:text-white'
                  : 'bg-black/[0.03] dark:bg-white/[0.03] text-[#3F3F46] dark:text-[#B4B4BE] hover:bg-black/[0.06] dark:hover:bg-white/[0.06]'
              }`}
            >
              <span className="flex items-center gap-3 text-sm font-medium">
                <DiagonalIcon className="w-4 h-4 shrink-0" />
                <span>{t.inspector.diagonals}</span>
              </span>
              <span
                className={`text-xs font-medium ${
                  grid.diagonals
                    ? 'text-[#CCFF00]'
                    : 'text-[#71717A] dark:text-[#71717A]'
                }`}
              >
                {grid.diagonals ? t.inspector.on : t.inspector.off}
              </span>
            </button>
          </div>

          {/* Grid Style Controls */}
          <div className="pt-2 space-y-3.5">
            {/* Color swatches */}
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#6B6B73] dark:text-[#8E8E98]">
                {t.inspector.gridColor}
              </span>
              <div className="flex items-center gap-2">
                {GRID_COLOR_OPTIONS.map((swatch) => {
                  const selected =
                    grid.color.toLowerCase() === swatch.hex.toLowerCase();
                  const label = getGridColorLabel(swatch.id, swatch.name);
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      onClick={() => onGridChange({ ...grid, color: swatch.hex })}
                      aria-label={label}
                      title={label}
                      className={`w-6 h-6 rounded-full transition-transform cursor-pointer border border-black/25 dark:border-white/25 ${
                        selected
                          ? 'ring-2 ring-[#141416] dark:ring-[#CCFF00] ring-offset-2 ring-offset-white dark:ring-offset-[#141417] scale-110'
                          : 'hover:scale-105'
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Opacity slider */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#6B6B73] dark:text-[#8E8E98]">
                  {t.inspector.opacity}
                </span>
                <span className="font-mono tabular-nums text-[#3F3F46] dark:text-[#D4D4D8]">
                  {Math.round(grid.opacity * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.15}
                max={1}
                step={0.05}
                value={grid.opacity}
                onChange={(e) =>
                  onGridChange({ ...grid, opacity: parseFloat(e.target.value) })
                }
                aria-label={t.inspector.opacityAria}
                className="studio-slider w-full text-[#141416] dark:text-white"
              />
            </div>

            {/* Stroke thickness segmented control */}
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-[#6B6B73] dark:text-[#8E8E98] shrink-0">
                {t.inspector.weight}
              </span>
              <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-black/[0.05] dark:bg-white/[0.05] flex-1 max-w-[190px]">
                {strokeWeights.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onGridChange({ ...grid, strokeWeight: item.id })}
                    className={`py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      grid.strokeWeight === item.id
                        ? 'bg-white dark:bg-[#27272E] text-[#141416] dark:text-white shadow-xs'
                        : 'text-[#6B6B73] dark:text-[#8E8E98] hover:text-[#141416] dark:hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 2: SEGMENTS, SLOPE & PROPORTIONALITY */}
      {showInclination && (
        <section className="p-5 space-y-4">
          <div className="flex items-baseline justify-between">
            <h2 className="text-sm font-semibold tracking-tight">
              {t.inspector.segmentsTitle}
            </h2>
            <span className="text-xs font-mono tabular-nums text-[#6B6B73] dark:text-[#8E8E98]">
              {t.inspector.segmentsCount(lines.length, MAX_INCLINATION_LINES)}
            </span>
          </div>

          <p className="text-xs leading-relaxed text-[#6B6B73] dark:text-[#8E8E98]">
            {t.inspector.segmentsDescription(MAX_INCLINATION_LINES)}
          </p>

          {/* Vivid fluorescent color selector */}
          <div className="space-y-2">
            <span className="text-xs text-[#6B6B73] dark:text-[#8E8E98] block">
              {t.inspector.activeNeonColor}
            </span>
            <div className="grid grid-cols-4 gap-2">
              {VIVID_LINE_COLORS.map((swatch) => {
                const active =
                  activeLineColor.toLowerCase() === swatch.hex.toLowerCase();
                const label = getVividColorLabel(swatch.id, swatch.name);
                return (
                  <button
                    key={swatch.id}
                    type="button"
                    onClick={() => onActiveLineColorChange(swatch.hex)}
                    title={label}
                    aria-label={label}
                    className={`min-h-[40px] rounded-xl flex flex-col items-center justify-center gap-1 border transition-all cursor-pointer ${
                      active
                        ? 'border-[#141416] dark:border-white bg-black/[0.04] dark:bg-white/[0.08]'
                        : 'border-black/10 dark:border-white/10 hover:border-black/25 dark:hover:border-white/25'
                    }`}
                  >
                    <span
                      className="w-5 h-5 rounded-full border border-black/20"
                      style={{ backgroundColor: swatch.hex }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Ray extension & plumb guide switches */}
          <div className="space-y-2">
            <label className="flex items-center justify-between min-h-[36px] cursor-pointer text-xs">
              <span className="text-[#3F3F46] dark:text-[#D4D4D8]">
                {t.inspector.extendLine}
              </span>
              <input
                type="checkbox"
                checked={defaultExtended}
                onChange={(e) => onDefaultExtendedChange(e.target.checked)}
                className="w-4 h-4 accent-[#CCFF00] rounded cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between min-h-[36px] cursor-pointer text-xs">
              <span className="text-[#3F3F46] dark:text-[#D4D4D8]">
                {t.inspector.plumbGuides}
              </span>
              <input
                type="checkbox"
                checked={defaultShowGuides}
                onChange={(e) => onDefaultShowGuidesChange(e.target.checked)}
                className="w-4 h-4 accent-[#CCFF00] rounded cursor-pointer"
              />
            </label>
          </div>

          {/* Proportionality Comparison Block */}
          {lines.length >= 2 &&
            (() => {
              const baseIdx = Math.max(
                0,
                lines.findIndex((l) => l.id === baseLineId)
              );
              const baseLine = lines[baseIdx] ?? lines[0];
              const lengths = lines.map((l) =>
                calculateSegmentLength(
                  l.start,
                  l.end,
                  naturalSize.width,
                  naturalSize.height
                )
              );
              const baseLen = Math.max(0.0001, lengths[baseIdx] ?? 1);
              const maxLen = Math.max(0.0001, ...lengths);

              return (
                <div className="pt-3 border-t border-black/8 dark:border-white/8 space-y-3">
                  <div className="flex items-baseline justify-between">
                    <h3 className="text-xs font-semibold tracking-tight">
                      {t.inspector.comparisonTitle}
                    </h3>
                    <span className="text-[11px] font-mono tabular-nums text-[#6B6B73] dark:text-[#8E8E98]">
                      {t.inspector.comparisonBase(baseIdx + 1)}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {lines.map((line, idx) => {
                      const len = lengths[idx];
                      const ratio = len / baseLen;
                      const isBase = line.id === baseLine.id;
                      const pct = Math.round(ratio * 100);
                      const frac = isBase ? null : formatProportionFraction(ratio);
                      const inverseFits =
                        !isBase && ratio > 0.05 && ratio < 0.95 ? 1 / ratio : null;
                      const barPct = Math.max(5, Math.min(100, (len / maxLen) * 100));

                      return (
                        <div key={`ratio-${line.id}`} className="space-y-1">
                          <div className="flex items-baseline justify-between gap-2 text-xs">
                            <span className="flex items-center gap-2 font-medium min-w-0">
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0 border border-black/25"
                                style={{ backgroundColor: line.color }}
                              />
                              <span className="font-mono text-[11px]">S{idx + 1}</span>
                              {!isBase && (
                                <button
                                  type="button"
                                  onClick={() => onSetBaseLineId(line.id)}
                                  className="text-[11px] text-[#6B6B73] dark:text-[#8E8E98] hover:text-[#141416] dark:hover:text-[#CCFF00] underline decoration-dotted underline-offset-2 cursor-pointer"
                                >
                                  {t.inspector.setAsBase}
                                </button>
                              )}
                            </span>

                            <span className="font-mono tabular-nums text-[11px] shrink-0">
                              {isBase ? (
                                <span className="text-[#6B6B73] dark:text-[#A1A1AA]">
                                  {t.inspector.baseBadge}
                                </span>
                              ) : (
                                <span>
                                  <strong className="font-semibold text-[#141416] dark:text-white">
                                    {ratio.toFixed(2)}×
                                  </strong>{' '}
                                  <span className="text-[#6B6B73] dark:text-[#8E8E98]">
                                    ({pct}%{frac ? ` · ${frac}` : ''})
                                  </span>
                                </span>
                              )}
                            </span>
                          </div>

                          <div className="h-2 w-full rounded-full bg-black/[0.07] dark:bg-white/[0.08] overflow-hidden">
                            <div
                              className="h-full rounded-full transition-[width] duration-100"
                              style={{
                                width: `${barPct}%`,
                                backgroundColor: line.color,
                              }}
                            />
                          </div>

                          {inverseFits !== null && (
                            <p className="text-[11px] text-[#6B6B73] dark:text-[#8E8E98] font-mono tabular-nums">
                              {t.inspector.fitsTimes(
                                idx + 1,
                                inverseFits.toFixed(2),
                                baseIdx + 1
                              )}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

          {/* Active Segments List */}
          {lines.length > 0 ? (
            <div className="space-y-1.5 pt-2 border-t border-black/8 dark:border-white/8">
              {lines.map((line, idx) => {
                const selected = selectedLineId === line.id;
                const isBase = line.id === baseLineId;

                return (
                  <div
                    key={line.id}
                    onClick={() => onSelectLine(selected ? null : line.id)}
                    className={`group px-3 py-2 rounded-xl flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      selected
                        ? 'bg-black/[0.07] dark:bg-white/[0.09]'
                        : 'bg-black/[0.025] dark:bg-white/[0.03] hover:bg-black/[0.05] dark:hover:bg-white/[0.06]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-5 h-5 rounded-full shrink-0 flex items-center justify-center text-[10px] font-mono font-bold bg-[#0E0E10] border"
                        style={{ color: line.color, borderColor: line.color }}
                      >
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-medium truncate">
                          {t.inspector.segmentName(idx + 1)}
                          {lines.length >= 2 && isBase && (
                            <span className="ml-1.5 text-[11px] font-normal text-[#6B6B73] dark:text-[#9898A2]">
                              {t.inspector.baseInline}
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {lines.length >= 2 && !isBase && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSetBaseLineId(line.id);
                          }}
                          title={t.inspector.baseBtnTitle}
                          className="px-2 h-8 rounded-lg text-[11px] font-medium text-[#6B6B73] dark:text-[#8E8E98] hover:text-[#141416] dark:hover:text-[#CCFF00] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                        >
                          {t.inspector.baseBtn}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleLineVisibility(line.id);
                        }}
                        aria-label={
                          line.visible
                            ? t.inspector.hideSegment
                            : t.inspector.showSegment
                        }
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6B6B73] dark:text-[#8E8E98] hover:text-[#141416] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                      >
                        {line.visible ? (
                          <Eye className="w-3.5 h-3.5" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5 opacity-50" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteLine(line.id);
                        }}
                        aria-label={t.inspector.deleteSegment(idx + 1)}
                        title={t.inspector.deleteSegmentTitle}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6B6B73] dark:text-[#8E8E98] hover:text-red-500 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={onClearLines}
                className="w-full min-h-[42px] mt-2 px-3.5 py-2 rounded-xl border border-red-500/30 bg-red-500/[0.06] text-red-600 dark:text-red-400 hover:bg-red-500/[0.12] text-xs font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5 shrink-0" />
                <span>{t.inspector.clearAllGuides(lines.length)}</span>
              </button>
            </div>
          ) : (
            <p className="text-xs text-[#71717A] dark:text-[#71717A] py-2">
              {t.inspector.noSegmentsHint}
            </p>
          )}
        </section>
      )}

      {/* SECTION 3: FRAMING, TONAL STUDY & EXPORT */}
      {showView && (
        <section className="p-5 space-y-4">
          <h2 className="text-sm font-semibold tracking-tight">
            {t.inspector.framingTitle}
          </h2>

          {hasCropHistory && (
            <button
              type="button"
              onClick={onRestoreOriginalImage}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-black/10 dark:border-white/10 text-xs font-medium text-[#141416] dark:text-[#F4F4F5] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>{t.inspector.restoreOriginal}</span>
            </button>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() =>
                onAdjustmentsChange({
                  ...adjustments,
                  grayscale: !adjustments.grayscale,
                })
              }
              aria-pressed={adjustments.grayscale}
              className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
                adjustments.grayscale
                  ? 'bg-[#141416] text-white dark:bg-[#24242A] dark:text-[#CCFF00]'
                  : 'bg-black/[0.03] dark:bg-white/[0.03] text-[#3F3F46] dark:text-[#B4B4BE] hover:bg-black/[0.06] dark:hover:bg-white/[0.06]'
              }`}
            >
              <Contrast className="w-3.5 h-3.5 shrink-0" />
              <span>{t.inspector.monochrome}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                onAdjustmentsChange({ ...adjustments, flipX: !adjustments.flipX })
              }
              aria-pressed={adjustments.flipX}
              className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
                adjustments.flipX
                  ? 'bg-[#141416] text-white dark:bg-[#24242A] dark:text-[#CCFF00]'
                  : 'bg-black/[0.03] dark:bg-white/[0.03] text-[#3F3F46] dark:text-[#B4B4BE] hover:bg-black/[0.06] dark:hover:bg-white/[0.06]'
              }`}
            >
              <FlipHorizontal2 className="w-3.5 h-3.5 shrink-0" />
              <span>{t.inspector.mirror}</span>
            </button>
          </div>

          {/* Image Dimming Slider */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#6B6B73] dark:text-[#8E8E98]">
                {t.inspector.dimImage}
              </span>
              <span className="font-mono tabular-nums text-[#3F3F46] dark:text-[#D4D4D8]">
                {Math.round(adjustments.dim * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={0.65}
              step={0.05}
              value={adjustments.dim}
              onChange={(e) =>
                onAdjustmentsChange({
                  ...adjustments,
                  dim: parseFloat(e.target.value),
                })
              }
              aria-label={t.inspector.dimImageAria}
              className="studio-slider w-full text-[#141416] dark:text-white"
            />
          </div>

          {/* Studio Appearance, PWA Install & Export PNG */}
          <div className="pt-2 space-y-2">
            <button
              type="button"
              onClick={onExportPng}
              disabled={isExporting}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#141416] text-white dark:bg-[#F4F4F5] dark:text-[#0E0E10] text-xs font-semibold flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>
                {isExporting ? t.inspector.exportingPng : t.inspector.exportPng}
              </span>
            </button>

            <PWAInstallButton variant="panel" />

            <button
              type="button"
              onClick={onToggleTheme}
              className="w-full min-h-[40px] px-3 py-2 rounded-xl text-xs font-medium text-[#52525B] dark:text-[#A1A1AA] hover:text-[#141416] dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.04] flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {isDark ? (
                <Sun className="w-3.5 h-3.5" />
              ) : (
                <Moon className="w-3.5 h-3.5" />
              )}
              <span>
                {isDark ? t.inspector.switchToLight : t.inspector.switchToDark}
              </span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
};
