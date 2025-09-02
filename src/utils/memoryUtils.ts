// 内存管理工具类
export class MemoryManager {
  private static imageCache = new Map<string, HTMLImageElement>();
  private static maxCacheSize = 50; // 最大缓存图片数量
  
  // 获取或创建图片
  static async getImage(src: string): Promise<HTMLImageElement> {
    if (this.imageCache.has(src)) {
      return this.imageCache.get(src)!;
    }
    
    const img = new Image();
    img.crossOrigin = 'anonymous';
    
    return new Promise((resolve, reject) => {
      img.onload = () => {
        // 检查缓存大小，清理旧的图片
        if (this.imageCache.size >= this.maxCacheSize) {
          const firstKey = this.imageCache.keys().next().value;
          this.imageCache.delete(firstKey);
        }
        
        this.imageCache.set(src, img);
        resolve(img);
      };
      img.onerror = reject;
      img.src = src;
    });
  }
  
  // 清理特定图片缓存
  static clearImage(src: string): void {
    this.imageCache.delete(src);
  }
  
  // 清理所有图片缓存
  static clearAllImages(): void {
    this.imageCache.clear();
  }
  
  // 获取缓存状态
  static getCacheInfo(): { size: number; maxSize: number; keys: string[] } {
    return {
      size: this.imageCache.size,
      maxSize: this.maxCacheSize,
      keys: Array.from(this.imageCache.keys())
    };
  }
  
  // 清理Canvas缓存
  static clearCanvasCache(canvas: HTMLCanvasElement): void {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }
  
  // 压缩图片到合理大小
  static compressImage(
    canvas: HTMLCanvasElement, 
    maxWidth: number = 1920, 
    maxHeight: number = 1080,
    quality: number = 0.8
  ): string {
    const { width, height } = canvas;
    
    // 如果图片已经足够小，直接返回
    if (width <= maxWidth && height <= maxHeight) {
      return canvas.toDataURL('image/jpeg', quality);
    }
    
    // 计算缩放比例
    const ratio = Math.min(maxWidth / width, maxHeight / height);
    const newWidth = Math.round(width * ratio);
    const newHeight = Math.round(height * ratio);
    
    // 创建新的canvas进行缩放
    const compressCanvas = document.createElement('canvas');
    const ctx = compressCanvas.getContext('2d')!;
    
    compressCanvas.width = newWidth;
    compressCanvas.height = newHeight;
    
    // 使用高质量缩放
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(canvas, 0, 0, newWidth, newHeight);
    
    return compressCanvas.toDataURL('image/jpeg', quality);
  }
  
  // 检查内存使用情况
  static checkMemoryUsage(): void {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      console.log('Memory Usage:', {
        used: Math.round(memory.usedJSHeapSize / 1024 / 1024) + ' MB',
        total: Math.round(memory.totalJSHeapSize / 1024 / 1024) + ' MB',
        limit: Math.round(memory.jsHeapSizeLimit / 1024 / 1024) + ' MB'
      });
    }
  }
  
  // 强制垃圾回收（仅在开发环境）
  static forceGarbageCollection(): void {
    if (process.env.NODE_ENV === 'development' && 'gc' in window) {
      (window as any).gc();
    }
  }
}



