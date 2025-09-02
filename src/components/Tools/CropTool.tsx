import { useRef, useState, useCallback, useEffect } from 'react';
import { Rect, Text } from 'react-konva';
import { useCanvasStore } from '@/stores/canvasStore';
import { MemoryManager } from '@/utils/memoryUtils';
import Konva from 'konva';

interface CropToolProps {
  stageRef: React.RefObject<Konva.Stage>;
}

export default function CropTool({ stageRef }: CropToolProps) {
  const [isSelecting, setIsSelecting] = useState(false);
  const [cropRect, setCropRect] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);
  const [startPos, setStartPos] = useState<{ x: number; y: number } | null>(null);
  
  const { selectedTool, selectedLayerId, layers, updateLayer } = useCanvasStore();
  const selectedLayer = layers.find(layer => layer.id === selectedLayerId);
  
  const handleMouseDown = useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
    if (selectedTool !== 'crop' || !selectedLayer) return;
    
    const pos = e.target.getStage()?.getPointerPosition();
    if (pos) {
      setIsSelecting(true);
      setStartPos(pos);
      setCropRect({
        x: pos.x,
        y: pos.y,
        width: 0,
        height: 0,
      });
    }
  }, [selectedTool, selectedLayer]);
  
  const handleMouseMove = useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
    if (!isSelecting || selectedTool !== 'crop' || !startPos) return;
    
    const pos = e.target.getStage()?.getPointerPosition();
    if (pos) {
      setCropRect({
        x: Math.min(startPos.x, pos.x),
        y: Math.min(startPos.y, pos.y),
        width: Math.abs(pos.x - startPos.x),
        height: Math.abs(pos.y - startPos.y),
      });
    }
  }, [isSelecting, selectedTool, startPos]);
  
  const handleMouseUp = useCallback(async () => {
    if (!isSelecting || selectedTool !== 'crop' || !cropRect || !selectedLayer) return;
    
    setIsSelecting(false);
    
    if (cropRect.width < 10 || cropRect.height < 10) {
      setCropRect(null);
      return;
    }
    
    // 执行裁剪操作
    if (selectedLayer.type === 'image' && selectedLayer.data) {
      try {
        console.log('开始裁剪操作');
        console.log('选中图层:', selectedLayer.data);
        console.log('裁剪区域:', cropRect);
        
        // 使用MemoryManager获取图片
        const img = await MemoryManager.getImage(selectedLayer.data.src);
        
        // 计算裁剪区域相对于图片的位置
        const layerData = selectedLayer.data;
        
        // 图片在画布上的实际显示区域
        const displayX = layerData.x;
        const displayY = layerData.y;
        const displayWidth = layerData.width * (layerData.scaleX || 1);
        const displayHeight = layerData.height * (layerData.scaleY || 1);
        
        // 检查裁剪区域是否与图片重叠
        if (cropRect.x + cropRect.width < displayX || 
            cropRect.x > displayX + displayWidth ||
            cropRect.y + cropRect.height < displayY || 
            cropRect.y > displayY + displayHeight) {
          console.log('裁剪区域与图片不重叠');
          setCropRect(null);
          return;
        }
        
        // 计算重叠区域
        const overlapX = Math.max(cropRect.x, displayX);
        const overlapY = Math.max(cropRect.y, displayY);
        const overlapWidth = Math.min(cropRect.x + cropRect.width, displayX + displayWidth) - overlapX;
        const overlapHeight = Math.min(cropRect.y + cropRect.height, displayY + displayHeight) - overlapY;
        
        if (overlapWidth <= 0 || overlapHeight <= 0) {
          console.log('无有效重叠区域');
          setCropRect(null);
          return;
        }
        
        // 计算在原始图片中的位置 (考虑缩放)
        const scaleX = img.width / displayWidth;
        const scaleY = img.height / displayHeight;
        
        const sourceX = (overlapX - displayX) * scaleX;
        const sourceY = (overlapY - displayY) * scaleY;
        const sourceWidth = overlapWidth * scaleX;
        const sourceHeight = overlapHeight * scaleY;
        
        console.log('原始图片尺寸:', img.width, 'x', img.height);
        console.log('显示尺寸:', displayWidth, 'x', displayHeight);
        console.log('裁剪源区域:', { sourceX, sourceY, sourceWidth, sourceHeight });
        
        // 创建canvas进行裁剪
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d')!;
        
        canvas.width = Math.round(sourceWidth);
        canvas.height = Math.round(sourceHeight);
        
        // 绘制裁剪后的图片
        ctx.drawImage(
          img,
          Math.round(sourceX), 
          Math.round(sourceY), 
          Math.round(sourceWidth), 
          Math.round(sourceHeight),
          0, 
          0, 
          Math.round(sourceWidth), 
          Math.round(sourceHeight)
        );
        
        // 生成裁剪后的图片数据
        const croppedDataURL = canvas.toDataURL('image/png', 0.9);
        
        // 更新图层数据
        updateLayer(selectedLayerId!, {
          data: {
            ...selectedLayer.data,
            src: croppedDataURL,
            x: overlapX,
            y: overlapY,
            width: Math.round(sourceWidth),
            height: Math.round(sourceHeight),
            scaleX: 1,
            scaleY: 1,
          }
        });
        
        console.log('裁剪完成');
        setCropRect(null);
      } catch (error) {
        console.error('裁剪失败:', error);
        setCropRect(null);
      }
    }
  }, [isSelecting, selectedTool, cropRect, selectedLayer, selectedLayerId, updateLayer]);
  
  // 绑定事件到stage
  const stage = stageRef.current;
  if (stage && selectedTool === 'crop') {
    stage.off('mousedown touchstart');
    stage.off('mousemove touchmove');
    stage.off('mouseup touchend');
    
    stage.on('mousedown touchstart', handleMouseDown);
    stage.on('mousemove touchmove', handleMouseMove);
    stage.on('mouseup touchend', handleMouseUp);
  }
  
  // ESC键取消裁剪
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedTool === 'crop') {
        setCropRect(null);
        setIsSelecting(false);
      }
    };
    
    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [selectedTool]);
  
  if (selectedTool !== 'crop') return null;
  
  // 如果没有选中图层，显示提示
  if (!selectedLayer || selectedLayer.type !== 'image') {
    return (
      <>
        <Rect
          x={50}
          y={50}
          width={300}
          height={60}
          fill="rgba(255, 255, 255, 0.95)"
          stroke="#ccc"
          strokeWidth={1}
          cornerRadius={8}
          shadowColor="rgba(0, 0, 0, 0.1)"
          shadowBlur={10}
          shadowOffsetX={2}
          shadowOffsetY={2}
        />
        <Text
          x={70}
          y={70}
          text="请先选择一个图片图层，然后使用裁剪工具"
          fontSize={14}
          fill="#666"
          fontFamily="Arial"
        />
      </>
    );
  }
  
  return (
    <>
      {/* 裁剪选择框 */}
      {cropRect && selectedLayer && (
        <>
          {/* 图片区域高亮 */}
          <Rect
            x={selectedLayer.data.x}
            y={selectedLayer.data.y}
            width={selectedLayer.data.width * (selectedLayer.data.scaleX || 1)}
            height={selectedLayer.data.height * (selectedLayer.data.scaleY || 1)}
            fill="transparent"
            stroke="#0066ff"
            strokeWidth={1}
            dash={[3, 3]}
            opacity={0.7}
          />
          
          {/* 裁剪区域边框 */}
          <Rect
            x={cropRect.x}
            y={cropRect.y}
            width={cropRect.width}
            height={cropRect.height}
            fill="rgba(0, 255, 0, 0.1)"
            stroke="#00ff00"
            strokeWidth={2}
            dash={[5, 5]}
          />
          
          {/* 裁剪区域四个角的控制点 */}
          {[
            { x: cropRect.x - 3, y: cropRect.y - 3 },
            { x: cropRect.x + cropRect.width - 3, y: cropRect.y - 3 },
            { x: cropRect.x - 3, y: cropRect.y + cropRect.height - 3 },
            { x: cropRect.x + cropRect.width - 3, y: cropRect.y + cropRect.height - 3 }
          ].map((corner, index) => (
            <Rect
              key={index}
              x={corner.x}
              y={corner.y}
              width={6}
              height={6}
              fill="#00ff00"
              stroke="#fff"
              strokeWidth={1}
            />
          ))}
          
          {/* 裁剪尺寸提示背景 */}
          <Rect
            x={cropRect.x}
            y={cropRect.y - 25}
            width={Math.max(120, cropRect.width * 0.8)}
            height={20}
            fill="rgba(0, 0, 0, 0.8)"
            cornerRadius={3}
          />
          
          {/* 裁剪尺寸文字 */}
          <Text
            x={cropRect.x + 5}
            y={cropRect.y - 20}
            text={`${Math.round(cropRect.width)} × ${Math.round(cropRect.height)}`}
            fontSize={12}
            fill="#ffffff"
            fontFamily="Arial"
          />
        </>
      )}
    </>
  );
}
