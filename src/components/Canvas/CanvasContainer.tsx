import { useEffect, useRef, useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { useCanvasStore } from '@/stores/canvasStore';
import { useAIStore } from '@/stores/aiStore';
import { 
  PlusIcon, 
  FolderOpenIcon,
  PhotoIcon,
} from '@heroicons/react/24/outline';
import Button from '@/components/UI/Button';
import LoadingSpinner from '@/components/UI/LoadingSpinner';

// 动态导入Konva画布，避免SSR问题
const KonvaCanvas = dynamic(
  () => import('./KonvaCanvas'),
  { 
    ssr: false,
    loading: () => <LoadingSpinner text="加载画布中..." />
  }
);



export default function CanvasContainer() {
  const canvasRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mainStageRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  
  const { 
    zoom, 
    pan, 
    layers, 
    canvasSize,
    selectedTool,
    selectedLayerId,
    setZoom, 
    setPan,
    addLayer 
  } = useCanvasStore();
  
  const { setOpen: setAIOpen } = useAIStore();
  
  // 处理鼠标滚轮缩放 - 按鼠标中心点缩放
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        
        const canvas = canvasRef.current;
        if (!canvas) return;
        
        // 获取鼠标相对于画布的位置
        const rect = canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        
        // 计算缩放因子
        const delta = e.deltaY > 0 ? 0.9 : 1.1;
        const newZoom = Math.max(0.1, Math.min(5, zoom * delta));
        
        // 计算鼠标在画布坐标系中的位置
        const mousePointTo = {
          x: (mouseX - pan.x) / zoom,
          y: (mouseY - pan.y) / zoom,
        };
        
        // 计算新的平移偏移，使缩放中心为鼠标位置
        const newPan = {
          x: mouseX - mousePointTo.x * newZoom,
          y: mouseY - mousePointTo.y * newZoom,
        };
        
        setZoom(newZoom);
        setPan(newPan);
      }
    };
    
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.addEventListener('wheel', handleWheel, { passive: false });
      return () => canvas.removeEventListener('wheel', handleWheel);
    }
  }, [zoom, pan, setZoom, setPan]);
  
  // 处理画布拖拽平移
  const handleMouseDown = useCallback((e: MouseEvent) => {
    const { selectedTool } = useCanvasStore.getState();
    
    // 只有在move工具状态下才拖动画布
    if (selectedTool === 'move') {
      e.preventDefault();
      let isPanning = true;
      let lastPanPoint = { x: e.clientX, y: e.clientY };
      
      const handleMouseMove = (e: MouseEvent) => {
        if (!isPanning) return;
        
        const deltaX = e.clientX - lastPanPoint.x;
        const deltaY = e.clientY - lastPanPoint.y;
        
        const currentPan = useCanvasStore.getState().pan;
        setPan({
          x: currentPan.x + deltaX,
          y: currentPan.y + deltaY
        });
        
        lastPanPoint = { x: e.clientX, y: e.clientY };
      };
      
      const handleMouseUp = () => {
        isPanning = false;
        // 恢复手型光标
        const canvas = canvasRef.current;
        if (canvas) {
          canvas.style.cursor = 'grab';
        }
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
      
      // 按下时变成握住的手型
      const canvas = canvasRef.current;
      if (canvas) {
        canvas.style.cursor = 'grabbing';
      }
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }
    // 在select工具状态下，不处理画布拖拽，让图层选择事件处理
  }, [setPan]);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.addEventListener('mousedown', handleMouseDown);
      return () => {
        canvas.removeEventListener('mousedown', handleMouseDown);
      };
    }
  }, [handleMouseDown]);
  

  
  // 处理拖拽上传
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };
  
  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };
  
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    files.forEach(file => {
      if (file.type.startsWith('image/')) {
        handleImageUpload(file);
      }
    });
  };
  
  const handleImageUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const newLayer = {
          id: `image_${Date.now()}`,
          type: 'image' as const,
          name: file.name,
          visible: true,
          locked: false,
          opacity: 1,
          blendMode: 'normal' as const,
          data: {
            src: e.target?.result as string,
            x: 100,
            y: 100,
            width: img.width,
            height: img.height,
            rotation: 0,
            scaleX: 1,
            scaleY: 1,
          },
        };
        addLayer(newLayer);
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  };
  
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach(file => {
      if (file.type.startsWith('image/')) {
        handleImageUpload(file);
      }
    });
    e.target.value = ''; // 重置input
  };
  
  const openFileDialog = () => {
    fileInputRef.current?.click();
  };
  
  const openAIPanel = () => {
    setAIOpen(true);
  };
  
  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* 隐藏的文件input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileSelect}
        className="hidden"
      />
      
      {/* 画布区域 */}
      <div
        ref={canvasRef}
        className={`canvas-container w-full h-full relative overflow-hidden ${dragOver ? 'drag-over' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {/* 主Konva画布 - 使用视口尺寸，画布实际尺寸在内部设置 */}
        <KonvaCanvas 
          width={canvasRef.current?.clientWidth || (typeof window !== 'undefined' ? window.innerWidth : 800)} 
          height={canvasRef.current?.clientHeight || (typeof window !== 'undefined' ? window.innerHeight : 600)}
          ref={mainStageRef}
        />
        

        
        {/* 简化的空状态提示 */}
        {layers.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center pointer-events-auto">
              <div className="text-gray-400 mb-4">
                <PhotoIcon className="w-12 h-12 mx-auto mb-2 opacity-60" />
                <p className="text-sm">拖拽图片到这里开始创作</p>
              </div>
              
              <Button 
                onClick={openFileDialog} 
                className="text-sm px-4 py-2"
                variant="ghost"
              >
                选择图片
              </Button>
            </div>
          </div>
        )}
      </div>
      

      
      {/* 拖拽提示 */}
      {dragOver && (
        <div className="absolute inset-0 bg-blue-500/20 border-2 border-dashed border-blue-400 flex items-center justify-center z-20">
          <div className="bg-white rounded-lg p-6 shadow-lg text-center">
            <PhotoIcon className="w-12 h-12 mx-auto mb-2 text-blue-500" />
            <p className="text-blue-600 font-medium">释放以添加图片</p>
          </div>
        </div>
      )}
    </div>
  );
}
