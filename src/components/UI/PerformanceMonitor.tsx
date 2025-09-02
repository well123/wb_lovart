import { useState, useEffect } from 'react';
import { MemoryManager } from '@/utils/memoryUtils';

interface PerformanceMonitorProps {
  show?: boolean;
}

const PerformanceMonitor = ({ show = false }: PerformanceMonitorProps) => {
  const [stats, setStats] = useState({
    fps: 0,
    memory: { used: 0, total: 0, limit: 0 },
    cacheInfo: { size: 0, maxSize: 0, keys: [] as string[] }
  });
  
  useEffect(() => {
    if (!show) return;
    
    let frameCount = 0;
    let lastTime = performance.now();
    let animationId: number;
    
    const updateStats = () => {
      frameCount++;
      const now = performance.now();
      
      if (now - lastTime >= 1000) {
        const fps = Math.round((frameCount * 1000) / (now - lastTime));
        
        let memory = { used: 0, total: 0, limit: 0 };
        if ('memory' in performance) {
          const mem = (performance as any).memory;
          memory = {
            used: Math.round(mem.usedJSHeapSize / 1024 / 1024),
            total: Math.round(mem.totalJSHeapSize / 1024 / 1024),
            limit: Math.round(mem.jsHeapSizeLimit / 1024 / 1024)
          };
        }
        
        const cacheInfo = MemoryManager.getCacheInfo();
        
        setStats({ fps, memory, cacheInfo });
        
        frameCount = 0;
        lastTime = now;
      }
      
      animationId = requestAnimationFrame(updateStats);
    };
    
    animationId = requestAnimationFrame(updateStats);
    
    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [show]);
  
  if (!show) return null;
  
  return (
    <div className="fixed top-14 left-2 z-50 bg-black/60 text-white p-1.5 rounded-md text-xs font-mono">
      <div className="space-y-0.5">
        <div>FPS: {stats.fps}</div>
        <div>Memory: {stats.memory.used}MB / {stats.memory.total}MB</div>
        <div>Cache: {stats.cacheInfo.size} / {stats.cacheInfo.maxSize} images</div>
        <div className="border-t border-gray-600 pt-0.5 mt-0.5">
          <button
            onClick={() => MemoryManager.clearAllImages()}
            className="text-xs bg-red-600 hover:bg-red-700 px-1 py-0.5 rounded mr-1"
          >
            Clear Cache
          </button>
          <button
            onClick={() => MemoryManager.checkMemoryUsage()}
            className="text-xs bg-blue-600 hover:bg-blue-700 px-1 py-0.5 rounded"
          >
            Log Memory
          </button>
        </div>
      </div>
    </div>
  );
};

export default PerformanceMonitor;



