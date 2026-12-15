import { CropRect } from '../types/encaje';

/**
 * Crops the source image at its full natural resolution using normalized [0..1] CropRect coordinates
 * and returns a Blob URL plus the resulting pixel dimensions.
 */
export async function cropImageToBlobUrl(
  imageSrc: string,
  crop: CropRect
): Promise<{ url: string; width: number; height: number }> {
  const img = new Image();
  img.crossOrigin = 'anonymous';

  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('No se pudo cargar la imagen para recortar.'));
    img.src = imageSrc;
  });

  const natW = img.naturalWidth || 1200;
  const natH = img.naturalHeight || 900;

  const sx = Math.max(0, Math.min(natW - 1, Math.round(crop.x * natW)));
  const sy = Math.max(0, Math.min(natH - 1, Math.round(crop.y * natH)));
  const sw = Math.max(16, Math.min(natW - sx, Math.round(crop.width * natW)));
  const sh = Math.max(16, Math.min(natH - sy, Math.round(crop.height * natH)));

  const canvas = document.createElement('canvas');
  canvas.width = sw;
  canvas.height = sh;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('No se pudo inicializar el contexto de recorte.');
  }

  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) resolve(result);
        else reject(new Error('Error al generar la imagen recortada.'));
      },
      'image/png',
      0.95
    );
  });

  const url = URL.createObjectURL(blob);
  return { url, width: sw, height: sh };
}
