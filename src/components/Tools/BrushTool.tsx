import { useRef, useState, useCallback, useEffect } from 'react';
import { useCanvasStore } from '@/stores/canvasStore';
import { useToolStore } from '@/stores/toolStore';
import Konva from 'konva';

interface BrushStroke {
  id: string;
  points: number[];
  color: string;
  strokeWidth: number;
  opacity: number;
}

interface CurrentStroke {
  points: number[];
  color: string;
  strokeWidth: number;
  opacity: number;
}

interface BrushToolData {
  brushStrokes: BrushStroke[];
  currentStroke: CurrentStroke | null;
  handleMouseDown: (e: Konva.KonvaEventObject<MouseEvent>) => void;
  handleMouseMove: (e: Konva.KonvaEventObject<MouseEvent>) => void;
  handleMouseUp: (e: Konva.KonvaEventObject<MouseEvent>) => void;
}

export function useBrushTool(stageRef: React.RefObject<Konva.Stage>): BrushToolData {
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPath, setCurrentPath] = useState<number[]>([]);
  const [brushStrokes, setBrushStrokes] = useState<BrushStroke[]>([]);
  
  const { selectedTool, addLayer } = useCanvasStore();
  const { brushSettings } = useToolStore();
  
  const handleMouseDown = useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
    if (selectedTool !== 'brush') return;
    
    // 检查是否按住了空格键（临时移动模式）
    const isSpacePressed = typeof window !== 'undefined' ? (window as any).isSpacePressed : false;
    if (isSpacePressed) return;
    
    // 阻止事件冒泡，确保可以在画布上绘画
    e.cancelBubble = true;
    
    setIsDrawing(true);
    const stage = e.target.getStage();
    const pos = stage?.getPointerPosition();
    if (pos && stage) {
      // 将屏幕坐标转换为画布坐标
      const transform = stage.getAbsoluteTransform().copy();
      transform.invert();
      const canvasPos = transform.point(pos);
      setCurrentPath([canvasPos.x, canvasPos.y]);
    }
  }, [selectedTool]);
  
  const handleMouseMove = useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
    if (!isDrawing || selectedTool !== 'brush') return;
    
    // 检查是否按住了空格键（临时移动模式）
    const isSpacePressed = typeof window !== 'undefined' ? (window as any).isSpacePressed : false;
    if (isSpacePressed) return;
    
    // 阻止事件冒泡
    e.cancelBubble = true;
    
    const stage = e.target.getStage();
    const point = stage?.getPointerPosition();
    if (point && stage) {
      // 将屏幕坐标转换为画布坐标
      const transform = stage.getAbsoluteTransform().copy();
      transform.invert();
      const canvasPos = transform.point(point);
      setCurrentPath(prev => [...prev, canvasPos.x, canvasPos.y]);
    }
  }, [isDrawing, selectedTool]);
  
  const handleMouseUp = useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
    if (!isDrawing || selectedTool !== 'brush') return;
    
    // 阻止事件冒泡
    e.cancelBubble = true;
    
    setIsDrawing(false);
    
    if (currentPath.length > 0) {
      const newStroke = {
        id: `brush_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        points: currentPath,
        color: brushSettings.color,
        strokeWidth: brushSettings.size,
        opacity: brushSettings.opacity,
      };
      
      setBrushStrokes(prev => [...prev, newStroke]);
      
      // 将画笔描边添加为新图层
      const newLayer = {
        id: newStroke.id,
        type: 'brush' as const,
        name: '画笔描边',
        visible: true,
        locked: false,
        opacity: brushSettings.opacity,
        blendMode: 'normal' as const,
        data: newStroke,
      };
      
      addLayer(newLayer);
    }
    
    setCurrentPath([]);
  }, [isDrawing, selectedTool, currentPath, brushSettings, addLayer]);
  
  // 监听空格键释放，重置画笔状态
  useEffect(() => {
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' && isDrawing) {
        // 空格键释放时，如果正在绘制，则停止绘制
        setIsDrawing(false);
        setCurrentPath([]);
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('keyup', handleKeyUp);
      return () => {
        window.removeEventListener('keyup', handleKeyUp);
      };
    }
  }, [isDrawing]);

  // 绑定事件到stage
  const stage = stageRef.current;
  if (stage && selectedTool === 'brush') {
    stage.off('mousedown touchstart');
    stage.off('mousemove touchmove');
    stage.off('mouseup touchend');
    
    stage.on('mousedown touchstart', handleMouseDown);
    stage.on('mousemove touchmove', handleMouseMove);
    stage.on('mouseup touchend', handleMouseUp);
  }
  
  return {
    brushStrokes,
    currentStroke: isDrawing && currentPath.length > 0 ? {
      points: currentPath,
      color: brushSettings.color,
      strokeWidth: brushSettings.size,
      opacity: brushSettings.opacity,
    } : null,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp
  };
}

// 保持向后兼容的默认导出
export default function BrushTool({ stageRef }: { stageRef: React.RefObject<Konva.Stage> }) {
  useBrushTool(stageRef);
  return null; // 这个组件不渲染任何内容，只是处理事件
}
