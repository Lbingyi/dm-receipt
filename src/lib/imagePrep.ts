export interface PreparedScreenshot {
  id: string;
  name: string;
  dataUrl: string;
  originalWidth: number;
  originalHeight: number;
  outputWidth: number;
  outputHeight: number;
  isPortrait: boolean;
  trimmedHeader: boolean;
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Could not decode image: ${file.name}`));
    };
    img.src = url;
  });
}

export async function prepareScreenshot(
  file: File,
  options: {
    trimTopHeader: boolean;
    maxWidth?: number;
    quality?: number;
    totalCount?: number;
  },
): Promise<PreparedScreenshot> {
  const count = options.totalCount ?? 1;
  const defaultMaxWidth = count >= 6 ? 760 : count >= 3 ? 860 : 980;
  const defaultQuality = count >= 6 ? 0.72 : count >= 3 ? 0.76 : 0.8;
  const maxWidth = options.maxWidth ?? defaultMaxWidth;
  const quality = options.quality ?? defaultQuality;
  const img = await loadImageFromFile(file);

  const originalWidth = img.naturalWidth || img.width;
  const originalHeight = img.naturalHeight || img.height;
  const isPortrait = originalHeight / Math.max(1, originalWidth) > 1.25;

  // Crop top 12% status & contact header bar when enabled
  const shouldTrim = options.trimTopHeader;
  const cropTopPx = shouldTrim ? Math.round(originalHeight * 0.12) : 0;
  const sourceHeight = Math.max(1, originalHeight - cropTopPx);

  const scale = originalWidth > maxWidth ? maxWidth / originalWidth : 1;
  const outputWidth = Math.max(1, Math.round(originalWidth * scale));
  const outputHeight = Math.max(1, Math.round(sourceHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = outputWidth;
  canvas.height = outputHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Browser 2D canvas context unavailable.');
  }

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, outputWidth, outputHeight);
  ctx.drawImage(
    img,
    0,
    cropTopPx,
    originalWidth,
    sourceHeight,
    0,
    0,
    outputWidth,
    outputHeight,
  );

  const dataUrl = canvas.toDataURL('image/jpeg', quality);

  return {
    id: `${file.name}-${file.size}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: file.name || 'screenshot.jpg',
    dataUrl,
    originalWidth,
    originalHeight,
    outputWidth,
    outputHeight,
    isPortrait,
    trimmedHeader: shouldTrim,
  };
}
