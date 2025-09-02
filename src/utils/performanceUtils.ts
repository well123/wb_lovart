// 性能优化工具函数

// 节流函数 - 限制函数执行频率
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let lastCall = 0;
  return (...args: Parameters<T>) => {
    const now = Date.now();
    if (now - lastCall >= delay) {
      lastCall = now;
      func(...args);
    }
  };
}

// 防抖函数 - 延迟执行，避免频繁调用
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
}

// 请求动画帧节流 - 用于动画和拖拽
export function rafThrottle<T extends (...args: any[]) => any>(
  func: T
): (...args: Parameters<T>) => void {
  let ticking = false;
  return (...args: Parameters<T>) => {
    if (!ticking) {
      requestAnimationFrame(() => {
        func(...args);
        ticking = false;
      });
      ticking = true;
    }
  };
}

// 批量更新优化
export class BatchUpdater {
  private updates: Map<string, any> = new Map();
  private timeoutId: NodeJS.Timeout | null = null;
  private readonly delay: number;

  constructor(delay: number = 16) { // 约60fps
    this.delay = delay;
  }

  add(key: string, update: any) {
    this.updates.set(key, update);
    this.scheduleUpdate();
  }

  private scheduleUpdate() {
    if (this.timeoutId) return;
    
    this.timeoutId = setTimeout(() => {
      this.flush();
    }, this.delay);
  }

  private flush() {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
    
    // 这里可以添加批量处理逻辑
    this.updates.clear();
  }

  cancel() {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
    this.updates.clear();
  }
}

// 内存管理优化
export class MemoryOptimizer {
  private static instance: MemoryOptimizer;
  private cache = new Map<string, any>();
  private maxCacheSize = 100;

  static getInstance(): MemoryOptimizer {
    if (!MemoryOptimizer.instance) {
      MemoryOptimizer.instance = new MemoryOptimizer();
    }
    return MemoryOptimizer.instance;
  }

  set(key: string, value: any) {
    if (this.cache.size >= this.maxCacheSize) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }
    this.cache.set(key, value);
  }

  get(key: string): any {
    return this.cache.get(key);
  }

  clear() {
    this.cache.clear();
  }
}

// 渲染性能监控
export class PerformanceMonitor {
  private static instance: PerformanceMonitor;
  private frameCount = 0;
  private lastTime = performance.now();
  private fps = 60;

  static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor();
    }
    return PerformanceMonitor.instance;
  }

  update() {
    this.frameCount++;
    const currentTime = performance.now();
    
    if (currentTime - this.lastTime >= 1000) {
      this.fps = Math.round((this.frameCount * 1000) / (currentTime - this.lastTime));
      this.frameCount = 0;
      this.lastTime = currentTime;
      
      // 如果FPS过低，可以触发性能优化
      if (this.fps < 30) {
        this.triggerOptimization();
      }
    }
  }

  getFPS(): number {
    return this.fps;
  }

  private triggerOptimization() {
    // 可以在这里添加性能优化逻辑
    console.warn(`Low FPS detected: ${this.fps}. Consider optimizing rendering.`);
  }
}

// 图层渲染优化
export class LayerRenderer {
  private static instance: LayerRenderer;
  private visibleLayers = new Set<string>();
  private viewportBounds = { x: 0, y: 0, width: 0, height: 0 };

  static getInstance(): LayerRenderer {
    if (!LayerRenderer.instance) {
      LayerRenderer.instance = new LayerRenderer();
    }
    return LayerRenderer.instance;
  }

  updateViewport(x: number, y: number, width: number, height: number) {
    this.viewportBounds = { x, y, width, height };
  }

  isLayerVisible(layer: any): boolean {
    // 简单的视口裁剪检查
    const layerBounds = {
      x: layer.data.x,
      y: layer.data.y,
      width: layer.data.width * (layer.data.scaleX || 1),
      height: layer.data.height * (layer.data.scaleY || 1)
    };

    return !(
      layerBounds.x + layerBounds.width < this.viewportBounds.x ||
      layerBounds.x > this.viewportBounds.x + this.viewportBounds.width ||
      layerBounds.y + layerBounds.height < this.viewportBounds.y ||
      layerBounds.y > this.viewportBounds.y + this.viewportBounds.height
    );
  }

  optimizeLayers(layers: any[]): any[] {
    return layers.filter(layer => this.isLayerVisible(layer));
  }
}

const performanceUtils = {
  throttle,
  debounce,
  rafThrottle,
  BatchUpdater,
  MemoryOptimizer,
  PerformanceMonitor,
  LayerRenderer
};

export default performanceUtils;
