import { useCallback, useState } from 'react';
import { useCanvasStore } from '@/stores/canvasStore';
import Konva from 'konva';

interface ZoomToolProps {
  stageRef: React.RefObject<Konva.Stage>;
}

export default function ZoomTool({ stageRef }: ZoomToolProps) {
  const { selectedTool, zoom, setZoom, pan, setPan } = useCanvasStore();
  const [isZooming, setIsZooming] = useState(false);
  
  const handleStageClick = useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
    if (selectedTool !== 'zoom') return;
    
    const stage = e.target.getStage();
    if (!stage) return;
    
    const pos = stage.getPointerPosition();
    if (!pos) return;
    
    // 检查是否按住了Alt键（缩小）
    const isZoomOut = e.evt.altKey;
    const zoomFactor = isZoomOut ? 0.8 : 1.25;
    const newZoom = Math.max(0.1, Math.min(5, zoom * zoomFactor));
    
    // 计算缩放中心点
    const mousePointTo = {
      x: (pos.x - pan.x) / zoom,
      y: (pos.y - pan.y) / zoom,
    };
    
    const newPos = {
      x: pos.x - mousePointTo.x * newZoom,
      y: pos.y - mousePointTo.y * newZoom,
    };
    
    setZoom(newZoom);
    setPan(newPos);
  }, [selectedTool, zoom, pan, setZoom, setPan]);
  
  const handleMouseDown = useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
    if (selectedTool !== 'zoom') return;
    setIsZooming(true);
  }, [selectedTool]);
  
  const handleMouseUp = useCallback(() => {
    if (selectedTool !== 'zoom') return;
    setIsZooming(false);
  }, [selectedTool]);
  
  // 绑定事件到stage
  const stage = stageRef.current;
  if (stage && selectedTool === 'zoom') {
    stage.off('click tap');
    stage.off('mousedown touchstart');
    stage.off('mouseup touchend');
    
    stage.on('click tap', handleStageClick);
    stage.on('mousedown touchstart', handleMouseDown);
    stage.on('mouseup touchend', handleMouseUp);
    
    // 设置鼠标样式
    stage.container().style.cursor = isZooming ? 'grabbing' : 'zoom-in';
  } else if (stage) {
    stage.container().style.cursor = 'default';
  }
  
  return null; // 缩放工具不需要渲染任何内容
}



