import {
  GridConfig,
  ImageAdjustments,
  InclinationLine,
  clipLineToUnitBox,
  strokeWeightToPx,
} from '../types/encaje';

export async function exportAnnotatedPng(
  imageSrc: string,
  title: string,
  grid: GridConfig,
  lines: InclinationLine[],
  adjustments: ImageAdjustments
): Promise<void> {
  const img = new Image();
  img.crossOrigin = 'anonymous';

  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('No se pudo cargar la imagen para exportar.'));
    img.src = imageSrc;
  });

  const w = img.naturalWidth || 1200;
  const h = img.naturalHeight || 900;
  const scaleFactor = Math.max(w, h) / 900;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Draw base image (with optional grayscale & horizontal flip)
  ctx.save();
  if (adjustments.grayscale) {
    ctx.filter = 'grayscale(100%)';
  }
  if (adjustments.flipX) {
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(img, 0, 0, w, h);
  ctx.restore();

  // Optional dim veil
  if (adjustments.dim > 0) {
    ctx.fillStyle = `rgba(0, 0, 0, ${adjustments.dim})`;
    ctx.fillRect(0, 0, w, h);
  }

  // Helper to convert normalized point respecting flipX
  const toPx = (x: number, y: number) => ({
    x: (adjustments.flipX ? 1 - x : x) * w,
    y: y * h,
  });

  // Draw Grids
  const baseStroke = strokeWeightToPx(grid.strokeWeight) * scaleFactor;
  ctx.save();
  ctx.strokeStyle = grid.color;
  ctx.globalAlpha = grid.opacity;
  ctx.lineWidth = baseStroke;

  const drawSegment = (x1: number, y1: number, x2: number, y2: number, dash: number[] = []) => {
    ctx.save();
    ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  };

  if (grid.quadrants) {
    ctx.save();
    ctx.globalAlpha = grid.opacity * 0.58;
    ctx.lineWidth = baseStroke * 0.8;
    drawSegment(w * 0.25, 0, w * 0.25, h);
    drawSegment(w * 0.75, 0, w * 0.75, h);
    drawSegment(0, h * 0.25, w, h * 0.25);
    drawSegment(0, h * 0.75, w, h * 0.75);
    ctx.restore();

    drawSegment(w * 0.5, 0, w * 0.5, h);
    drawSegment(0, h * 0.5, w, h * 0.5);
  }

  if (grid.thirds) {
    drawSegment(w / 3, 0, w / 3, h);
    drawSegment((w * 2) / 3, 0, (w * 2) / 3, h);
    drawSegment(0, h / 3, w, h / 3);
    drawSegment(0, (h * 2) / 3, w, (h * 2) / 3);
  }

  if (grid.diagonals) {
    drawSegment(0, 0, w, h, [8 * scaleFactor, 6 * scaleFactor]);
    drawSegment(w, 0, 0, h, [8 * scaleFactor, 6 * scaleFactor]);
  }
  ctx.restore();

  // Draw Inclination Lines
  for (const line of lines) {
    if (!line.visible) continue;

    const p1 = toPx(line.start.x, line.start.y);
    const p2 = toPx(line.end.x, line.end.y);

    // Auxiliary horizontal/vertical guides from point A
    if (line.showGuides) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 1.2 * scaleFactor;
      ctx.setLineDash([6 * scaleFactor, 6 * scaleFactor]);
      ctx.beginPath();
      ctx.moveTo(0, p1.y);
      ctx.lineTo(w, p1.y);
      ctx.moveTo(p1.x, 0);
      ctx.lineTo(p1.x, h);
      ctx.stroke();
      ctx.restore();
    }

    // Extended ray
    if (line.extended) {
      const clipped = clipLineToUnitBox(
        { x: adjustments.flipX ? 1 - line.start.x : line.start.x, y: line.start.y },
        { x: adjustments.flipX ? 1 - line.end.x : line.end.x, y: line.end.y }
      );
      if (clipped) {
        const c1 = { x: clipped[0].x * w, y: clipped[0].y * h };
        const c2 = { x: clipped[1].x * w, y: clipped[1].y * h };
        ctx.save();
        ctx.strokeStyle = 'rgba(0,0,0,0.6)';
        ctx.lineWidth = 4 * scaleFactor;
        ctx.setLineDash([10 * scaleFactor, 7 * scaleFactor]);
        ctx.beginPath();
        ctx.moveTo(c1.x, c1.y);
        ctx.lineTo(c2.x, c2.y);
        ctx.stroke();

        ctx.strokeStyle = line.color;
        ctx.lineWidth = 2.2 * scaleFactor;
        ctx.beginPath();
        ctx.moveTo(c1.x, c1.y);
        ctx.lineTo(c2.x, c2.y);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Core vivid segment with dark contrast casing
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.85)';
    ctx.lineWidth = 6 * scaleFactor;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();

    ctx.strokeStyle = line.color;
    ctx.lineWidth = 3.2 * scaleFactor;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();

    // Endpoints A & B
    for (const pt of [p1, p2]) {
      ctx.fillStyle = '#0E0E10';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 7.5 * scaleFactor, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = line.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 4.5 * scaleFactor, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const link = document.createElement('a');
  link.download = `plumb-${slug || 'referencia'}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
