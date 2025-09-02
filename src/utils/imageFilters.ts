import { ImageAdjustments } from '@/types';

// 图像滤镜工具类
export class ImageFilters {
  /**
   * 应用图像调整到Canvas
   */
  static applyAdjustments(
    canvas: HTMLCanvasElement,
    adjustments: ImageAdjustments
  ): HTMLCanvasElement {
    const ctx = canvas.getContext('2d');
    if (!ctx) return canvas;

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    // 应用各种调整
    for (let i = 0; i < data.length; i += 4) {
      let r = data[i];
      let g = data[i + 1];
      let b = data[i + 2];
      const a = data[i + 3];

      // 应用亮度调整
      if (adjustments.brightness !== 0) {
        const factor = 1 + adjustments.brightness / 100;
        r = Math.max(0, Math.min(255, r * factor));
        g = Math.max(0, Math.min(255, g * factor));
        b = Math.max(0, Math.min(255, b * factor));
      }

      // 应用对比度调整
      if (adjustments.contrast !== 0) {
        const factor = 1 + adjustments.contrast / 100;
        const mid = 128;
        r = Math.max(0, Math.min(255, (r - mid) * factor + mid));
        g = Math.max(0, Math.min(255, (g - mid) * factor + mid));
        b = Math.max(0, Math.min(255, (b - mid) * factor + mid));
      }

      // 应用饱和度调整
      if (adjustments.saturation !== 0) {
        const factor = 1 + adjustments.saturation / 100;
        const gray = 0.299 * r + 0.587 * g + 0.114 * b;
        r = Math.max(0, Math.min(255, gray + factor * (r - gray)));
        g = Math.max(0, Math.min(255, gray + factor * (g - gray)));
        b = Math.max(0, Math.min(255, gray + factor * (b - gray)));
      }

      // 应用色调调整
      if (adjustments.hue !== 0) {
        const hue = adjustments.hue * Math.PI / 180;
        const cos = Math.cos(hue);
        const sin = Math.sin(hue);
        
        const newR = r * cos - g * sin;
        const newG = r * sin + g * cos;
        const newB = b;
        
        r = Math.max(0, Math.min(255, newR));
        g = Math.max(0, Math.min(255, newG));
        b = Math.max(0, Math.min(255, newB));
      }

      // 应用色温调整
      if (adjustments.temperature !== 0) {
        const factor = adjustments.temperature / 100;
        if (factor > 0) {
          // 暖色调（增加红色，减少蓝色）
          r = Math.max(0, Math.min(255, r + factor * 20));
          b = Math.max(0, Math.min(255, b - factor * 20));
        } else {
          // 冷色调（增加蓝色，减少红色）
          r = Math.max(0, Math.min(255, r + factor * 20));
          b = Math.max(0, Math.min(255, b - factor * 20));
        }
      }

      // 应用曝光调整
      if (adjustments.exposure !== 0) {
        const factor = Math.pow(2, adjustments.exposure / 100);
        r = Math.max(0, Math.min(255, r * factor));
        g = Math.max(0, Math.min(255, g * factor));
        b = Math.max(0, Math.min(255, b * factor));
      }

      // 应用阴影和高光调整
      if (adjustments.shadows !== 0 || adjustments.highlights !== 0) {
        const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
        
        if (luminance < 128 && adjustments.shadows !== 0) {
          // 阴影调整
          const factor = 1 + adjustments.shadows / 100;
          r = Math.max(0, Math.min(255, r * factor));
          g = Math.max(0, Math.min(255, g * factor));
          b = Math.max(0, Math.min(255, b * factor));
        } else if (luminance > 128 && adjustments.highlights !== 0) {
          // 高光调整
          const factor = 1 + adjustments.highlights / 100;
          r = Math.max(0, Math.min(255, r * factor));
          g = Math.max(0, Math.min(255, g * factor));
          b = Math.max(0, Math.min(255, b * factor));
        }
      }

      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
      data[i + 3] = a;
    }

    ctx.putImageData(imageData, 0, 0);
    return canvas;
  }

  /**
   * 创建应用了滤镜的图像元素
   */
  static createFilteredImage(
    originalImage: HTMLImageElement,
    adjustments: ImageAdjustments
  ): Promise<HTMLImageElement> {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        resolve(originalImage);
        return;
      }

      canvas.width = originalImage.naturalWidth;
      canvas.height = originalImage.naturalHeight;

      // 绘制原始图像
      ctx.drawImage(originalImage, 0, 0);

      // 应用滤镜
      this.applyAdjustments(canvas, adjustments);

      // 创建新的图像元素
      const filteredImage = new Image();
      filteredImage.onload = () => resolve(filteredImage);
      filteredImage.src = canvas.toDataURL();
    });
  }
}
