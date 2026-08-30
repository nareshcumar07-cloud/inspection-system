export async function preprocessImage(imgUrl: string, scale: number = 2): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("Failed to get canvas context"));
      
      // Upscale
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas);
    };
    img.onerror = reject;
    img.src = imgUrl;
  });
}

export function convertToGrayscale(canvas: HTMLCanvasElement): HTMLCanvasElement {
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  
  for (let i = 0; i < data.length; i += 4) {
    const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
    data[i] = avg; // red
    data[i + 1] = avg; // green
    data[i + 2] = avg; // blue
  }
  ctx.putImageData(imageData, 0, 0);
  return canvas;
}

export function enhanceContrast(canvas: HTMLCanvasElement): HTMLCanvasElement {
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  const factor = (259 * (128 + 255)) / (255 * (259 - 128));
  
  for (let i = 0; i < data.length; i += 4) {
    data[i] = factor * (data[i] - 128) + 128;
    data[i + 1] = factor * (data[i + 1] - 128) + 128;
    data[i + 2] = factor * (data[i + 2] - 128) + 128;
  }
  ctx.putImageData(imageData, 0, 0);
  return canvas;
}

export function applyAdaptiveThreshold(canvas: HTMLCanvasElement): HTMLCanvasElement {
  // Simple binary threshold for now as a fallback
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  
  for (let i = 0; i < data.length; i += 4) {
    const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
    const val = avg > 128 ? 255 : 0;
    data[i] = val;
    data[i + 1] = val;
    data[i + 2] = val;
  }
  ctx.putImageData(imageData, 0, 0);
  return canvas;
}

export function sharpenImage(canvas: HTMLCanvasElement): HTMLCanvasElement {
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const w = canvas.width;
  const h = canvas.height;
  const mix = 0.5;
  const weights = [0, -1, 0, -1, 5, -1, 0, -1, 0];
  const katet = Math.round(Math.sqrt(weights.length));
  const half = (katet * 0.5) | 0;
  
  const src = ctx.getImageData(0, 0, w, h);
  const dst = ctx.createImageData(w, h);
  const sw = w * 4;
  
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dstOff = (y * w + x) * 4;
      let r = 0, g = 0, b = 0;
      
      for (let cy = 0; cy < katet; cy++) {
        for (let cx = 0; cx < katet; cx++) {
          const scy = y + cy - half;
          const scx = x + cx - half;
          if (scy >= 0 && scy < h && scx >= 0 && scx < w) {
            const srcOff = (scy * w + scx) * 4;
            const wt = weights[cy * katet + cx];
            r += src.data[srcOff] * wt;
            g += src.data[srcOff + 1] * wt;
            b += src.data[srcOff + 2] * wt;
          }
        }
      }
      
      dst.data[dstOff] = r * mix + src.data[dstOff] * (1 - mix);
      dst.data[dstOff + 1] = g * mix + src.data[dstOff + 1] * (1 - mix);
      dst.data[dstOff + 2] = b * mix + src.data[dstOff + 2] * (1 - mix);
      dst.data[dstOff + 3] = src.data[dstOff + 3];
    }
  }
  ctx.putImageData(dst, 0, 0);
  return canvas;
}

export interface WordData {
  text: string;
  bbox: [number, number, number, number]; // x, y, width, height (percentage)
  confidence: number;
}

export function mergeOcrResults(results: WordData[][], distanceThreshold = 2): WordData[] {
  // Flatten and filter empty words
  const allWords = results.flat().filter(w => w.text.trim().length > 0);
  
  // Sort by confidence
  allWords.sort((a, b) => b.confidence - a.confidence);
  
  const merged: WordData[] = [];
  
  for (const word of allWords) {
    let isDuplicate = false;
    for (const existing of merged) {
      // Check if bounding boxes overlap significantly or are very close
      const centerDistX = Math.abs((word.bbox[0] + word.bbox[2]/2) - (existing.bbox[0] + existing.bbox[2]/2));
      const centerDistY = Math.abs((word.bbox[1] + word.bbox[3]/2) - (existing.bbox[1] + existing.bbox[3]/2));
      
      if (centerDistX < distanceThreshold && centerDistY < distanceThreshold) {
        isDuplicate = true;
        break;
      }
    }
    
    if (!isDuplicate) {
      merged.push(word);
    }
  }
  
  return merged;
}
