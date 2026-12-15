import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Crosshair,
  Hand,
  ImagePlus,
  Maximize2,
  Trash2,
  Undo2,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  CanvasToolMode,
  GridConfig,
  ImageAdjustments,
  InclinationLine,
  MAX_INCLINATION_LINES,
  NormalizedPoint,
  calculateSegmentLength,
  clipLineToUnitBox,
  formatProportionFraction,
  strokeWeightToPx,
} from '../types/encaje';

interface StudioCanvasProps {
  imageSrc: string;
  imageTitle: string;
  grid: GridConfig;
  lines: InclinationLine[];
  activeLineColor: string;
  defaultExtended: boolean;
  defaultShowGuides: boolean;
  adjustments: ImageAdjustments;
  toolMode: CanvasToolMode;
  selectedLineId: string | null;
  baseLineId: string | null;
  onToolModeChange: (mode: CanvasToolMode) => void;
  onAddLine: (start: NormalizedPoint, end: NormalizedPoint) => void;
  onUpdateLinePoint: (
    lineId: string,
    endpoint: 'start' | 'end',
    point: NormalizedPoint
  ) => void;
  onSelectLine: (lineId: string | null) => void;
  onSetBaseLineId: (lineId: string) => void;
  onUndoLastLine: () => void;
  onDeleteLine: (lineId: string) => void;
  onClearLines: () => void;
  onImageDrop: (file: File) => void;
  onNaturalSizeChange: (size: { width: number; height: number }) => void;
}

interface DraggingHandle {
  lineId: string;
  endpoint: 'start' | 'end';
}

export const StudioCanvas: React.FC<StudioCanvasProps> = ({
  imageSrc,
  imageTitle,
  grid,
  lines,
  activeLineColor,
  defaultExtended,
  defaultShowGuides,
  adjustments,
  toolMode,
  selectedLineId,
  baseLineId,
  onToolModeChange,
  onAddLine,
  onUpdateLinePoint,
  onSelectLine,
  onSetBaseLineId,
  onUndoLastLine,
  onDeleteLine,
  onClearLines,
  onImageDrop,
  onNaturalSizeChange,
}) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const [viewportSize, setViewportSize] = useState({ width: 800, height: 600 });
  const [naturalSize, setNaturalSize] = useState({ width: 1200, height: 900 });
  const [imageError, setImageError] = useState(false);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const zoomRef = useRef(1);
  const panRef = useRef({ x: 0, y: 0 });
  zoomRef.current = zoom;
  panRef.current = pan;

  const [isPanning, setIsPanning] = useState(false);
  const panStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(
    null
  );
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{
    distance: number;
    midX: number;
    midY: number;
    zoom: number;
    panX: number;
    panY: number;
  } | null>(null);

  const [pendingStart, setPendingStart] = useState<NormalizedPoint | null>(null);
  const [hoverPoint, setHoverPoint] = useState<NormalizedPoint | null>(null);
  const [draggingHandle, setDraggingHandle] = useState<DraggingHandle | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  // Reset image error and pending start when image changes
  useEffect(() => {
    setImageError(false);
    setPendingStart(null);
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [imageSrc]);

  // Keyboard shortcuts: Escape cancels pending point, Delete/Backspace removes selected line, Ctrl/Cmd+Z undoes last line
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'Escape' && pendingStart) {
        setPendingStart(null);
        setHoverPoint(null);
        return;
      }

      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedLineId) {
        e.preventDefault();
        onDeleteLine(selectedLineId);
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        if (pendingStart) {
          e.preventDefault();
          setPendingStart(null);
          setHoverPoint(null);
        } else if (lines.length > 0) {
          e.preventDefault();
          onUndoLastLine();
        }
        return;
      }

      if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        setZoom((prev) => Math.min(5, Number((prev + 0.25).toFixed(2))));
      } else if (e.key === '-') {
        e.preventDefault();
        setZoom((prev) => {
          const next = Math.max(1, Number((prev - 0.25).toFixed(2)));
          if (next === 1) setPan({ x: 0, y: 0 });
          return next;
        });
      } else if (e.key === '0') {
        e.preventDefault();
        setZoom(1);
        setPan({ x: 0, y: 0 });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pendingStart, selectedLineId, lines.length, onDeleteLine, onUndoLastLine]);

  // Smooth cursor-anchored mouse wheel & trackpad zoom directly over the viewport
  useEffect(() => {
    const node = viewportRef.current;
    if (!node) return;

    const onWheelNative = (e: WheelEvent) => {
      e.preventDefault();
      const rect = node.getBoundingClientRect();
      const currentZoom = zoomRef.current;
      const currentPan = panRef.current;

      const zoomFactor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
      const nextZoom = Math.min(5, Math.max(1, Number((currentZoom * zoomFactor).toFixed(3))));

      if (nextZoom <= 1.005) {
        setZoom(1);
        setPan({ x: 0, y: 0 });
        return;
      }

      const mx = e.clientX - (rect.left + rect.width / 2);
      const my = e.clientY - (rect.top + rect.height / 2);
      const stageX = (mx - currentPan.x) / currentZoom;
      const stageY = (my - currentPan.y) / currentZoom;

      setZoom(nextZoom);
      setPan({
        x: mx - stageX * nextZoom,
        y: my - stageY * nextZoom,
      });
    };

    node.addEventListener('wheel', onWheelNative, { passive: false });
    return () => node.removeEventListener('wheel', onWheelNative);
  }, []);

  // Observe viewport dimensions for exact aspect-ratio fitting
  useEffect(() => {
    const node = viewportRef.current;
    if (!node) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) {
          setViewportSize({ width, height });
        }
      }
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Compute exact fitted image box inside viewport (with comfortable breathing room)
  const padX = viewportSize.width < 640 ? 16 : 40;
  const padY = viewportSize.height < 640 ? 24 : 52;
  const availW = Math.max(120, viewportSize.width - padX * 2);
  const availH = Math.max(120, viewportSize.height - padY * 2);
  const imgAspect = naturalSize.width / Math.max(1, naturalSize.height);
  const availAspect = availW / availH;

  let fittedW = availW;
  let fittedH = availH;
  if (imgAspect > availAspect) {
    fittedW = availW;
    fittedH = availW / imgAspect;
  } else {
    fittedH = availH;
    fittedW = availH * imgAspect;
  }

  // Convert client pointer position to canonical normalized [0..1] image coordinates
  const clientToNormalized = useCallback(
    (clientX: number, clientY: number): NormalizedPoint | null => {
      const stage = stageRef.current;
      if (!stage) return null;
      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;

      let nx = (clientX - rect.left) / rect.width;
      let ny = (clientY - rect.top) / rect.height;
      nx = Math.min(1, Math.max(0, nx));
      ny = Math.min(1, Math.max(0, ny));

      return {
        x: adjustments.flipX ? 1 - nx : nx,
        y: ny,
      };
    },
    [adjustments.flipX]
  );

  // Convert canonical normalized point into stage pixel position (respecting flipX)
  const toStagePx = (pt: NormalizedPoint) => ({
    x: (adjustments.flipX ? 1 - pt.x : pt.x) * fittedW,
    y: pt.y * fittedH,
  });

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const applyZoomLevel = (targetZoom: number) => {
    const next = Math.min(5, Math.max(1, Number(targetZoom.toFixed(2))));
    if (next <= 1) {
      setZoom(1);
      setPan({ x: 0, y: 0 });
      return;
    }
    const scaleRatio = next / zoomRef.current;
    setZoom(next);
    setPan((prev) => ({
      x: prev.x * scaleRatio,
      y: prev.y * scaleRatio,
    }));
  };

  const handleZoomStep = (delta: number) => {
    applyZoomLevel(zoomRef.current + delta);
  };

  // Multi-touch pinch-to-zoom & 2-finger pan on the viewport container
  const handleViewportPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Allow middle-button pan anywhere on canvas regardless of active tool
    if (e.pointerType === 'mouse' && e.button === 1) {
      e.preventDefault();
      setIsPanning(true);
      panStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        panX: panRef.current.x,
        panY: panRef.current.y,
      };
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }

    if (e.pointerType === 'touch') {
      activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activePointersRef.current.size === 2) {
        // Cancel any in-progress single-tap point when second finger arrives
        setPendingStart(null);
        setHoverPoint(null);
        setDraggingHandle(null);
        setIsPanning(false);
        const pts = Array.from(activePointersRef.current.values());
        const distance = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        pinchStartRef.current = {
          distance: Math.max(10, distance),
          midX: (pts[0].x + pts[1].x) / 2,
          midY: (pts[0].y + pts[1].y) / 2,
          zoom: zoomRef.current,
          panX: panRef.current.x,
          panY: panRef.current.y,
        };
      }
    }
  };

  const handleViewportPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isPanning && panStartRef.current && e.pointerType === 'mouse' && e.buttons === 4) {
      const dx = e.clientX - panStartRef.current.x;
      const dy = e.clientY - panStartRef.current.y;
      setPan({
        x: panStartRef.current.panX + dx,
        y: panStartRef.current.panY + dy,
      });
      return;
    }

    if (e.pointerType === 'touch' && activePointersRef.current.has(e.pointerId)) {
      activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activePointersRef.current.size === 2 && pinchStartRef.current && viewportRef.current) {
        const pts = Array.from(activePointersRef.current.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        const midX = (pts[0].x + pts[1].x) / 2;
        const midY = (pts[0].y + pts[1].y) / 2;
        const start = pinchStartRef.current;

        const nextZoom = Math.min(5, Math.max(1, start.zoom * (dist / start.distance)));
        if (nextZoom <= 1.005) {
          setZoom(1);
          setPan({ x: 0, y: 0 });
          return;
        }

        const rect = viewportRef.current.getBoundingClientRect();
        const startRelX = start.midX - (rect.left + rect.width / 2);
        const startRelY = start.midY - (rect.top + rect.height / 2);
        const curRelX = midX - (rect.left + rect.width / 2);
        const curRelY = midY - (rect.top + rect.height / 2);

        const stageX = (startRelX - start.panX) / start.zoom;
        const stageY = (startRelY - start.panY) / start.zoom;

        setZoom(nextZoom);
        setPan({
          x: curRelX - stageX * nextZoom,
          y: curRelY - stageY * nextZoom,
        });
      }
    }
  };

  const handleViewportPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') {
      activePointersRef.current.delete(e.pointerId);
      if (activePointersRef.current.size < 2) {
        pinchStartRef.current = null;
      }
    }
    if (isPanning && e.pointerType === 'mouse' && e.button === 1) {
      setIsPanning(false);
      panStartRef.current = null;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  // Stage pointer handlers (2-point inclination placement & handle dragging)
  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' && activePointersRef.current.size >= 2) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    if (toolMode === 'pan') {
      setIsPanning(true);
      panStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        panX: pan.x,
        panY: pan.y,
      };
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }

    if (draggingHandle) return;
    if (lines.length >= MAX_INCLINATION_LINES) return;

    const pt = clientToNormalized(e.clientX, e.clientY);
    if (!pt) return;

    if (!pendingStart) {
      setPendingStart(pt);
      setHoverPoint(pt);
    } else {
      const distPx = Math.hypot(
        (pt.x - pendingStart.x) * fittedW,
        (pt.y - pendingStart.y) * fittedH
      );
      if (distPx < 6) {
        // Ignore accidental double-tap on identical pixel
        return;
      }
      onAddLine(pendingStart, pt);
      setPendingStart(null);
      setHoverPoint(null);
    }
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isPanning && panStartRef.current) {
      const dx = e.clientX - panStartRef.current.x;
      const dy = e.clientY - panStartRef.current.y;
      setPan({
        x: panStartRef.current.panX + dx,
        y: panStartRef.current.panY + dy,
      });
      return;
    }

    if (draggingHandle) {
      const pt = clientToNormalized(e.clientX, e.clientY);
      if (pt) {
        onUpdateLinePoint(draggingHandle.lineId, draggingHandle.endpoint, pt);
      }
      return;
    }

    if (toolMode === 'inclination' && pendingStart) {
      const pt = clientToNormalized(e.clientX, e.clientY);
      if (pt) {
        setHoverPoint(pt);
      }
    }
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isPanning) {
      setIsPanning(false);
      panStartRef.current = null;
    }
    if (draggingHandle) {
      setDraggingHandle(null);
    }
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleHandlePointerDown = (
    e: React.PointerEvent<SVGGElement>,
    lineId: string,
    endpoint: 'start' | 'end'
  ) => {
    e.stopPropagation();
    if (toolMode === 'pan') return;
    setPendingStart(null);
    onSelectLine(lineId);
    setDraggingHandle({ lineId, endpoint });
    stageRef.current?.setPointerCapture(e.pointerId);
  };

  // Drag-and-drop file upload over canvas
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    if (e.currentTarget === e.target) {
      setIsDragOver(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onImageDrop(file);
    }
  };

  // Inverse scale so strokes & handles stay visually crisp regardless of zoom level
  const invScale = 1 / zoom;
  const gridStrokePx = strokeWeightToPx(grid.strokeWeight) * invScale;

  return (
    <div
      ref={viewportRef}
      onPointerDown={handleViewportPointerDown}
      onPointerMove={handleViewportPointerMove}
      onPointerUp={handleViewportPointerUp}
      onPointerCancel={handleViewportPointerUp}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className="relative flex-1 h-full w-full overflow-hidden flex items-center justify-center bg-[#E9E9E6] dark:bg-[#0B0B0D] select-none touch-none"
    >
      {/* Subtle drafting board dot texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.35] dark:opacity-[0.18]"
        style={{
          backgroundImage:
            'radial-gradient(circle, currentColor 0.85px, transparent 0.85px)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Contextual inline instruction when user is actively placing Point 1 or Point 2 */}
      {toolMode === 'inclination' && (
        <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-20 px-3.5 py-1.5 rounded-lg bg-[#141416]/85 dark:bg-[#1C1C21]/90 text-[#F4F4F5] backdrop-blur-md text-xs font-medium flex items-center gap-2.5 shadow-sm border border-white/10 max-w-[92vw]">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{
              backgroundColor:
                lines.length >= MAX_INCLINATION_LINES ? '#71717A' : activeLineColor,
            }}
          />
          <span className="truncate">
            {lines.length >= MAX_INCLINATION_LINES
              ? `Límite de ${MAX_INCLINATION_LINES} segmentos · Arrastra extremos o elimina uno para añadir otro`
              : pendingStart
                ? 'Toca el segundo punto para cerrar el segmento (Esc cancela)'
                : lines.length === 1
                  ? 'Traza un 2.º segmento para comparar su proporcionalidad'
                  : 'Toca 2 puntos sobre la imagen para trazar un segmento'}
          </span>
        </div>
      )}

      {/* Live Proportionality Comparison HUD (appears automatically with 2 or 3 segments) */}
      {lines.length >= 2 &&
        (() => {
          const baseIndex = Math.max(
            0,
            lines.findIndex((l) => l.id === baseLineId)
          );
          const baseLine = lines[baseIndex] ?? lines[0];
          const lengths = lines.map((l) =>
            calculateSegmentLength(l.start, l.end, naturalSize.width, naturalSize.height)
          );
          const baseLen = Math.max(0.0001, lengths[baseIndex] ?? 1);
          const maxLen = Math.max(0.0001, ...lengths);

          return (
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute top-14 sm:top-4 right-3 sm:right-4 z-20 w-[210px] sm:w-[232px] p-3 rounded-xl bg-white/92 dark:bg-[#16161A]/92 backdrop-blur-md border border-black/10 dark:border-white/10 shadow-sm text-[#141416] dark:text-[#F4F4F5] space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold tracking-tight">
                  Proporción
                </span>
                <span className="text-[11px] font-mono tabular-nums text-[#6B6B73] dark:text-[#8E8E98]">
                  Base: S{baseIndex + 1}
                </span>
              </div>

              <div className="space-y-1.5">
                {lines.map((line, idx) => {
                  const len = lengths[idx];
                  const ratio = len / baseLen;
                  const isBase = line.id === baseLine.id;
                  const frac = isBase ? null : formatProportionFraction(ratio);
                  const barPct = Math.max(6, Math.min(100, (len / maxLen) * 100));

                  return (
                    <button
                      key={line.id}
                      type="button"
                      onClick={() => onSetBaseLineId(line.id)}
                      title={`Usar S${idx + 1} como segmento base (1×)`}
                      className={`w-full text-left rounded-lg px-2 py-1.5 transition-colors cursor-pointer ${
                        isBase
                          ? 'bg-black/[0.06] dark:bg-white/[0.08]'
                          : 'hover:bg-black/[0.04] dark:hover:bg-white/[0.05]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="flex items-center gap-1.5 font-medium">
                          <span
                            className="w-2 h-2 rounded-full shrink-0 border border-black/25"
                            style={{ backgroundColor: line.color }}
                          />
                          <span className="font-mono">S{idx + 1}</span>
                        </span>
                        <span className="font-mono tabular-nums">
                          {isBase ? (
                            <span className="text-[#6B6B73] dark:text-[#A1A1AA]">
                              1.00× base
                            </span>
                          ) : (
                            <span>
                              <strong className="font-semibold">
                                {ratio.toFixed(2)}×
                              </strong>
                              {frac && (
                                <span className="text-[#6B6B73] dark:text-[#9898A2] ml-1">
                                  {frac}
                                </span>
                              )}
                            </span>
                          )}
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 w-full rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-[width] duration-75"
                          style={{
                            width: `${barPct}%`,
                            backgroundColor: line.color,
                          }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}

      {/* Zoomable & Pannable Reference Stage */}
      <div
        className="relative flex items-center justify-center transition-transform duration-75 ease-out will-change-transform"
        style={{
          transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
        }}
      >
        <div
          ref={stageRef}
          onPointerDown={handleStagePointerDown}
          onPointerMove={handleStagePointerMove}
          onPointerUp={handleStagePointerUp}
          onPointerCancel={handleStagePointerUp}
          style={{ width: fittedW, height: fittedH }}
          className={`relative shadow-2xl shadow-black/25 dark:shadow-black/60 bg-[#18181B] overflow-hidden ${
            toolMode === 'pan'
              ? isPanning
                ? 'cursor-grabbing'
                : 'cursor-grab'
              : lines.length >= MAX_INCLINATION_LINES
                ? 'cursor-default'
                : 'cursor-crosshair'
          }`}
        >
          {/* Reference Image or Resilient Fallback */}
          {!imageError ? (
            <img
              src={imageSrc}
              alt={imageTitle}
              referrerPolicy="no-referrer"
              draggable={false}
              onLoad={(e) => {
                const img = e.currentTarget;
                if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                  const next = {
                    width: img.naturalWidth,
                    height: img.naturalHeight,
                  };
                  setNaturalSize(next);
                  onNaturalSizeChange(next);
                }
              }}
              onError={() => setImageError(true)}
              className="block w-full h-full object-contain pointer-events-none select-none transition-[filter] duration-150"
              style={{
                filter: adjustments.grayscale ? 'grayscale(100%)' : 'none',
                transform: adjustments.flipX ? 'scaleX(-1)' : 'none',
              }}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-6 text-center bg-gradient-to-br from-[#1C1C20] to-[#111114] text-[#A1A1AA]">
              <ImagePlus className="w-8 h-8 opacity-70" />
              <p className="text-sm font-medium text-[#F4F4F5]">{imageTitle}</p>
              <p className="text-xs max-w-xs">
                No se pudo mostrar esta imagen. Carga otra fotografía desde tu dispositivo.
              </p>
            </div>
          )}

          {/* Optional Image Dimming Veil (helps grids & lines pop) */}
          {adjustments.dim > 0 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{ backgroundColor: `rgba(0, 0, 0, ${adjustments.dim})` }}
            />
          )}

          {/* Precision SVG Overlay: Grids + Inclination Lines */}
          <svg
            width={fittedW}
            height={fittedH}
            viewBox={`0 0 ${fittedW} ${fittedH}`}
            className="absolute inset-0 w-full h-full overflow-visible"
          >
            {/* 1. GRIDS LAYER */}
            <g
              stroke={grid.color}
              strokeOpacity={grid.opacity}
              strokeWidth={gridStrokePx}
              fill="none"
              className="pointer-events-none"
            >
              {/* 4 Cuadrantes (ejes centrales 1/2 y cuartos 1/4, 3/4) */}
              {grid.quadrants && (
                <g>
                  {/* Cuartos: la mitad de la mitad (25% y 75%) */}
                  <g
                    strokeOpacity={grid.opacity * 0.58}
                    strokeWidth={gridStrokePx * 0.8}
                  >
                    <line x1={fittedW * 0.25} y1={0} x2={fittedW * 0.25} y2={fittedH} />
                    <line x1={fittedW * 0.75} y1={0} x2={fittedW * 0.75} y2={fittedH} />
                    <line x1={0} y1={fittedH * 0.25} x2={fittedW} y2={fittedH * 0.25} />
                    <line x1={0} y1={fittedH * 0.75} x2={fittedW} y2={fittedH * 0.75} />
                  </g>
                  {/* Ejes centrales principales (50%) */}
                  <line x1={fittedW * 0.5} y1={0} x2={fittedW * 0.5} y2={fittedH} />
                  <line x1={0} y1={fittedH * 0.5} x2={fittedW} y2={fittedH * 0.5} />
                  {/* Marca central */}
                  <circle
                    cx={fittedW * 0.5}
                    cy={fittedH * 0.5}
                    r={4 * invScale}
                    strokeWidth={gridStrokePx}
                  />
                </g>
              )}

              {/* Regla de los tercios */}
              {grid.thirds && (
                <g>
                  <line x1={fittedW / 3} y1={0} x2={fittedW / 3} y2={fittedH} />
                  <line
                    x1={(fittedW * 2) / 3}
                    y1={0}
                    x2={(fittedW * 2) / 3}
                    y2={fittedH}
                  />
                  <line x1={0} y1={fittedH / 3} x2={fittedW} y2={fittedH / 3} />
                  <line
                    x1={0}
                    y1={(fittedH * 2) / 3}
                    x2={fittedW}
                    y2={(fittedH * 2) / 3}
                  />
                  {/* Power point intersections */}
                  {[1 / 3, 2 / 3].map((rx) =>
                    [1 / 3, 2 / 3].map((ry) => (
                      <circle
                        key={`third-${rx}-${ry}`}
                        cx={fittedW * rx}
                        cy={fittedH * ry}
                        r={2.5 * invScale}
                        fill={grid.color}
                        fillOpacity={Math.min(1, grid.opacity + 0.15)}
                        stroke="none"
                      />
                    ))
                  )}
                </g>
              )}

              {/* Diagonales */}
              {grid.diagonals && (
                <g strokeDasharray={`${6 * invScale} ${5 * invScale}`}>
                  <line x1={0} y1={0} x2={fittedW} y2={fittedH} />
                  <line x1={fittedW} y1={0} x2={0} y2={fittedH} />
                </g>
              )}
            </g>

            {/* 2. COMMITTED INCLINATION LINES */}
            {lines.map((line, index) => {
              if (!line.visible) return null;
              const p1 = toStagePx(line.start);
              const p2 = toStagePx(line.end);
              const isSelected = selectedLineId === line.id;
              const segNumber = index + 1;

              const visStart = {
                x: adjustments.flipX ? 1 - line.start.x : line.start.x,
                y: line.start.y,
              };
              const visEnd = {
                x: adjustments.flipX ? 1 - line.end.x : line.end.x,
                y: line.end.y,
              };

              const extendedBounds = line.extended
                ? clipLineToUnitBox(visStart, visEnd)
                : null;

              return (
                <g key={line.id}>
                  {/* Auxiliary plumb/level reference guides through point A */}
                  {line.showGuides && (
                    <g
                      stroke="#FFFFFF"
                      strokeOpacity={0.55}
                      strokeWidth={1.1 * invScale}
                      strokeDasharray={`${5 * invScale} ${5 * invScale}`}
                      className="pointer-events-none"
                    >
                      <line x1={0} y1={p1.y} x2={fittedW} y2={p1.y} />
                      <line x1={p1.x} y1={0} x2={p1.x} y2={fittedH} />
                    </g>
                  )}

                  {/* Extended infinite ray clipped to image borders */}
                  {extendedBounds && (
                    <g className="pointer-events-none">
                      <line
                        x1={extendedBounds[0].x * fittedW}
                        y1={extendedBounds[0].y * fittedH}
                        x2={extendedBounds[1].x * fittedW}
                        y2={extendedBounds[1].y * fittedH}
                        stroke="rgba(0,0,0,0.68)"
                        strokeWidth={4.2 * invScale}
                        strokeDasharray={`${8 * invScale} ${6 * invScale}`}
                      />
                      <line
                        x1={extendedBounds[0].x * fittedW}
                        y1={extendedBounds[0].y * fittedH}
                        x2={extendedBounds[1].x * fittedW}
                        y2={extendedBounds[1].y * fittedH}
                        stroke={line.color}
                        strokeOpacity={0.85}
                        strokeWidth={2 * invScale}
                        strokeDasharray={`${8 * invScale} ${6 * invScale}`}
                      />
                    </g>
                  )}

                  {/* High-contrast dark outer casing so vivid color pops on white or dark areas */}
                  <line
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke="rgba(0,0,0,0.85)"
                    strokeWidth={(isSelected ? 6.5 : 5.5) * invScale}
                    strokeLinecap="round"
                    className="pointer-events-none"
                  />

                  {/* Vivid fluorescent inclination line */}
                  <line
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke={line.color}
                    strokeWidth={(isSelected ? 3.5 : 2.8) * invScale}
                    strokeLinecap="round"
                    className="pointer-events-none"
                  />

                  {/* Draggable Point A (numbered 1/2/3) & Point B Handles */}
                  {(
                    [
                      { key: 'start' as const, pt: p1, showNum: true },
                      { key: 'end' as const, pt: p2, showNum: false },
                    ]
                  ).map(({ key, pt, showNum }) => (
                    <g
                      key={`${line.id}-${key}`}
                      transform={`translate(${pt.x}, ${pt.y})`}
                      onPointerDown={(e) => handleHandlePointerDown(e, line.id, key)}
                      className={toolMode === 'inclination' ? 'cursor-grab active:cursor-grabbing' : ''}
                    >
                      {/* Invisible 44px-equivalent touch target */}
                      <circle r={22 * invScale} fill="transparent" />
                      {showNum ? (
                        <>
                          <circle
                            r={(isSelected ? 11 : 10) * invScale}
                            fill="#0E0E10"
                            stroke={line.color}
                            strokeWidth={2 * invScale}
                          />
                          <text
                            x={0}
                            y={0.5 * invScale}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fill={line.color}
                            fontSize={10 * invScale}
                            fontWeight={700}
                            fontFamily="JetBrains Mono, monospace"
                            className="pointer-events-none"
                          >
                            {segNumber}
                          </text>
                        </>
                      ) : (
                        <>
                          <circle
                            r={(isSelected ? 8.5 : 7) * invScale}
                            fill="#0E0E10"
                            stroke={line.color}
                            strokeWidth={2.2 * invScale}
                          />
                          <circle r={3 * invScale} fill={line.color} />
                        </>
                      )}
                    </g>
                  ))}
                </g>
              );
            })}

            {/* 3. IN-PROGRESS 2-POINT PREVIEW */}
            {pendingStart && (
              <g className="pointer-events-none">
                {(() => {
                  const p1 = toStagePx(pendingStart);
                  const p2 = hoverPoint ? toStagePx(hoverPoint) : p1;
                  const visStart = {
                    x: adjustments.flipX ? 1 - pendingStart.x : pendingStart.x,
                    y: pendingStart.y,
                  };
                  const visEnd = hoverPoint
                    ? {
                        x: adjustments.flipX ? 1 - hoverPoint.x : hoverPoint.x,
                        y: hoverPoint.y,
                      }
                    : visStart;

                  const extendedPreview =
                    defaultExtended && hoverPoint
                      ? clipLineToUnitBox(visStart, visEnd)
                      : null;

                  return (
                    <>
                      {defaultShowGuides && (
                        <g
                          stroke="#FFFFFF"
                          strokeOpacity={0.45}
                          strokeWidth={1 * invScale}
                          strokeDasharray={`${4 * invScale} ${4 * invScale}`}
                        >
                          <line x1={0} y1={p1.y} x2={fittedW} y2={p1.y} />
                          <line x1={p1.x} y1={0} x2={p1.x} y2={fittedH} />
                        </g>
                      )}

                      {extendedPreview && (
                        <line
                          x1={extendedPreview[0].x * fittedW}
                          y1={extendedPreview[0].y * fittedH}
                          x2={extendedPreview[1].x * fittedW}
                          y2={extendedPreview[1].y * fittedH}
                          stroke={activeLineColor}
                          strokeOpacity={0.55}
                          strokeWidth={1.6 * invScale}
                          strokeDasharray={`${6 * invScale} ${6 * invScale}`}
                        />
                      )}

                      <line
                        x1={p1.x}
                        y1={p1.y}
                        x2={p2.x}
                        y2={p2.y}
                        stroke="rgba(0,0,0,0.75)"
                        strokeWidth={5 * invScale}
                        strokeLinecap="round"
                      />
                      <line
                        x1={p1.x}
                        y1={p1.y}
                        x2={p2.x}
                        y2={p2.y}
                        stroke={activeLineColor}
                        strokeWidth={2.6 * invScale}
                        strokeLinecap="round"
                      />
                      <circle
                        cx={p1.x}
                        cy={p1.y}
                        r={8 * invScale}
                        fill="#0E0E10"
                        stroke={activeLineColor}
                        strokeWidth={2.2 * invScale}
                      />
                      <circle cx={p1.x} cy={p1.y} r={3 * invScale} fill={activeLineColor} />
                    </>
                  );
                })()}
              </g>
            )}
          </svg>
        </div>
      </div>

      {/* Drag & Drop File Overlay */}
      {isDragOver && (
        <div className="pointer-events-none absolute inset-4 z-30 rounded-2xl border-2 border-dashed border-[#CCFF00] bg-[#0E0E10]/85 backdrop-blur-sm flex flex-col items-center justify-center gap-3 text-white">
          <Upload className="w-8 h-8 text-[#CCFF00]" />
          <p className="text-base font-medium">Suelta la imagen aquí para encajarla</p>
        </div>
      )}

      {/* Floating Bottom Controls: Mode & Actions (Left) + Always-Visible Zoom Bar (Right) */}
      <div className="pointer-events-none absolute inset-x-3 sm:inset-x-4 bottom-3 sm:bottom-4 z-20 flex flex-wrap items-center justify-between gap-2">
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="pointer-events-auto flex items-center gap-2"
        >
          {/* Mode Switcher */}
          <div className="flex items-center p-1 rounded-xl bg-white/90 dark:bg-[#16161A]/90 backdrop-blur-md border border-black/10 dark:border-white/10 shadow-sm">
            <button
              type="button"
              onClick={() => onToolModeChange('inclination')}
              title="Marcar 2 puntos de inclinación"
              aria-label="Modo inclinación"
              className={`min-h-[36px] px-2.5 sm:px-3 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                toolMode === 'inclination'
                  ? 'bg-[#141416] text-white dark:bg-[#CCFF00] dark:text-[#0E0E10]'
                  : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#141416] dark:hover:text-white'
              }`}
            >
              <Crosshair className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Inclinación</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setPendingStart(null);
                onToolModeChange('pan');
              }}
              title="Mover y desplazar imagen"
              aria-label="Modo mover lienzo"
              className={`min-h-[36px] px-2.5 sm:px-3 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                toolMode === 'pan'
                  ? 'bg-[#141416] text-white dark:bg-[#CCFF00] dark:text-[#0E0E10]'
                  : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#141416] dark:hover:text-white'
              }`}
            >
              <Hand className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Mover</span>
            </button>
          </div>

          {/* Direct Inclination Guide Deletion & Undo Controls */}
          {(lines.length > 0 || pendingStart) && (
            <div className="flex items-center p-1 rounded-xl bg-white/90 dark:bg-[#16161A]/90 backdrop-blur-md border border-black/10 dark:border-white/10 shadow-sm">
              <button
                type="button"
                onClick={() => {
                  if (pendingStart) {
                    setPendingStart(null);
                    setHoverPoint(null);
                  } else {
                    onUndoLastLine();
                  }
                }}
                title="Deshacer última guía de inclinación"
                aria-label="Deshacer última guía de inclinación"
                className="min-h-[36px] px-2.5 rounded-lg text-xs font-medium flex items-center gap-1.5 text-[#3F3F46] dark:text-[#D4D4D8] hover:bg-black/5 dark:hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Deshacer</span>
              </button>
              {lines.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setPendingStart(null);
                    setHoverPoint(null);
                    onClearLines();
                  }}
                  title="Eliminar todas las guías de inclinación"
                  aria-label="Eliminar todas las guías de inclinación"
                  className="min-h-[36px] px-2.5 rounded-lg text-xs font-medium flex items-center gap-1.5 text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Eliminar guías</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Always-Visible Zoom Controls (Mobile, Tablet & Desktop) */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="pointer-events-auto flex items-center gap-1 p-1 rounded-xl bg-white/90 dark:bg-[#16161A]/90 backdrop-blur-md border border-black/10 dark:border-white/10 shadow-sm"
        >
          <button
            type="button"
            onClick={() => handleZoomStep(-0.25)}
            disabled={zoom <= 1}
            aria-label="Alejar imagen"
            title="Alejar (-)"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#141416] dark:text-[#F4F4F5] hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-35 transition-colors cursor-pointer"
          >
            <ZoomOut className="w-4 h-4" />
          </button>

          <input
            type="range"
            min={1}
            max={5}
            step={0.05}
            value={zoom}
            onChange={(e) => applyZoomLevel(parseFloat(e.target.value))}
            aria-label="Nivel de zoom"
            className="studio-slider hidden md:block w-24 mx-1.5 text-[#141416] dark:text-white"
          />

          <button
            type="button"
            onClick={handleResetView}
            title="Restablecer zoom al 100% (tecla 0)"
            className="min-h-[36px] px-2 rounded-lg text-xs font-mono tabular-nums text-[#3F3F46] dark:text-[#D4D4D8] hover:bg-black/5 dark:hover:bg-white/10 min-w-[48px] text-center transition-colors cursor-pointer"
          >
            {Math.round(zoom * 100)}%
          </button>

          <button
            type="button"
            onClick={() => handleZoomStep(0.25)}
            disabled={zoom >= 5}
            aria-label="Acercar imagen"
            title="Acercar (+)"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#141416] dark:text-[#F4F4F5] hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-35 transition-colors cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          {(zoom > 1 || pan.x !== 0 || pan.y !== 0) && (
            <button
              type="button"
              onClick={handleResetView}
              aria-label="Ajustar a pantalla"
              title="Ajustar a pantalla"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#141416] dark:text-[#CCFF00] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
