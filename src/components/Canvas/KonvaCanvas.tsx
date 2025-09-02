import { useEffect, useRef, useState, useCallback, forwardRef, useImperativeHandle } from 'react';
import { Stage, Layer, Image as KonvaImage, Transformer, Rect, Circle, Text, Line, Group } from 'react-konva';
import { useCanvasStore } from '@/stores/canvasStore';
import { useToolStore } from '@/stores/toolStore';
import { useThrottle } from '@/hooks/useThrottle';
import { MemoryManager } from '@/utils/memoryUtils';
import { rafThrottle, PerformanceMonitor } from '@/utils/performanceUtils';
import { ImageFilters } from '@/utils/imageFilters';
import TextTool from '@/components/Tools/TextTool';
import EyedropperTool from '@/components/Tools/EyedropperTool';

import { useBrushTool } from '@/components/Tools/BrushTool';

import CropTool from '@/components/Tools/CropTool';
import SmartGuides from './SmartGuides';
import { useSmartGuides } from '@/hooks/useSmartGuides';
import Konva from 'konva';

interface KonvaCanvasProps {
  width: number;
  height: number;
}

const KonvaCanvas = forwardRef<Konva.Stage, KonvaCanvasProps>(({ width, height }, ref) => {
  // 核心引用
  const stageRef = useRef<Konva.Stage>(null);
  const transformerRef = useRef<Konva.Transformer>(null);
  
  // 状态管理
  const [images, setImages] = useState<{ [key: string]: HTMLImageElement }>({});
  const [selectedId, setSelectedId] = useState<string>('');
  

  
  const { 
    layers, 
    zoom, 
    pan, 
    selectedLayerId, 
    selectedTool,
    canvasSize,
    updateLayer,
    selectLayer 
  } = useCanvasStore();
  
  // 使用画笔工具 Hook
  const brushData = useBrushTool(stageRef);
  
  // 性能监控
  const performanceMonitor = PerformanceMonitor.getInstance();
  
  // 拖拽性能优化 - 使用ref避免重复创建
  const dragStartTimeRef = useRef<number>(0);
  const isDraggingRef = useRef<boolean>(false);
  
  // 智能辅助线
  const { guides, calculateGuides, clearGuides } = useSmartGuides({
    stageWidth: width,
    stageHeight: height,
    layers,
    selectedId
  });
  
  // 暴露stage引用给父组件
  useImperativeHandle(ref, () => stageRef.current!, []);
  
  // 加载图片 - 优化版本，减少不必要的重新渲染
  useEffect(() => {
    const loadImages = async () => {
      const imageLayers = layers.filter(layer => layer.type === 'image' && layer.data?.src);
      const newImages: { [key: string]: HTMLImageElement } = {};
      let hasNewImages = false;
      
      for (const layer of imageLayers) {
        if (!images[layer.id] && layer.data?.src) {
          hasNewImages = true;
          try {
            // 使用内存管理器加载图片
            const img = await MemoryManager.getImage(layer.data.src);
            newImages[layer.id] = img;
          } catch (error) {
            console.error(`Failed to load image for layer ${layer.id}:`, error);
          }
        }
      }
      
      if (hasNewImages) {
        setImages(prev => ({ ...prev, ...newImages }));
      }
    };
    
    // 只在layers数组长度变化时重新加载，而不是每次内容变化
    loadImages();
  }, [layers.length]); // 简化的依赖项
  
  // 清理不再使用的图片
  useEffect(() => {
    const currentLayerIds = new Set(layers.filter(l => l.type === 'image').map(l => l.id));
    const imageIds = Object.keys(images);
    
    imageIds.forEach(id => {
      if (!currentLayerIds.has(id)) {
        const newImages = { ...images };
        delete newImages[id];
        setImages(newImages);
      }
    });
  }, [layers, images]);
  
  // 同步 selectedId 和 selectedLayerId - 优化版本
  useEffect(() => {
    if (selectedId !== selectedLayerId) {
      setSelectedId(selectedLayerId || '');
    }
  }, [selectedLayerId, selectedId]);
  

  
  // 处理图层选择 - 修复版本
  const handleLayerClick = useCallback((layerId: string) => {
    // 只有在select工具状态下才能选中图层
    if (selectedTool === 'select' && selectedLayerId !== layerId) {
      selectLayer(layerId);
      setSelectedId(layerId); // 需要同步本地状态
    }
  }, [selectedTool, selectedLayerId, selectLayer]);


  
  // 处理背景点击（取消选择）
  const handleStageClick = (e: Konva.KonvaEventObject<MouseEvent>) => {
    // 点击Stage背景时取消选择（在任何工具状态下）
    if (e.target === e.target.getStage()) {
      selectLayer(null);
      setSelectedId('');
    }
  };

  // 处理背景点击（用于取消选中）- 安全版本
  const handleStageClickSimple = useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
    // 只在选择工具模式下处理背景点击
    if (selectedTool !== 'select') {
      return;
    }
    
    console.log('=== Background Click Event ===');
    console.log('Event target:', e.target);
    console.log('Current selectedTool:', selectedTool);
    console.log('Current selectedId:', selectedId);
    
    // 检查是否是通过空格键临时切换到move工具
    const isSpacePressed = typeof window !== 'undefined' ? (window as any).isSpacePressed : false;
    console.log('Is space pressed:', isSpacePressed);
    
    // 只有在非空格键临时移动状态下才取消选中
    if (!isSpacePressed) {
      console.log('✅ Clearing selection');
      selectLayer(null);
      setSelectedId(''); // 需要同步本地状态
    } else {
      console.log('❌ Not clearing selection - space pressed');
    }
    console.log('=== End Background Click Event ===');
  }, [selectedTool, selectLayer, selectedId]);
  
  // 处理变换 - 优化性能，减少频繁更新
  const handleTransformImmediate = useCallback((layerId: string, node: Konva.Node, isDrag: boolean = false) => {
    const currentLayer = layers.find(l => l.id === layerId);
    if (!currentLayer?.data) return;
    
    if (isDrag) {
      // 拖拽时只更新位置，不处理缩放
      if (currentLayer.type === 'brush') {
        // 画笔图层特殊处理：更新points数组
        const group = node as Konva.Group;
        const offsetX = group.x();
        const offsetY = group.y();
        
        if (offsetX !== 0 || offsetY !== 0) {
          const originalPoints = currentLayer.data.points;
          const newPoints = [];
          
          for (let i = 0; i < originalPoints.length; i += 2) {
            newPoints.push(originalPoints[i] + offsetX);
            newPoints.push(originalPoints[i + 1] + offsetY);
          }
          
          // 重置Group的位置
          group.x(0);
          group.y(0);
          
          // 更新图层数据
          updateLayer(layerId, { 
            data: {
              ...currentLayer.data,
              points: newPoints
            }
          });
        }
      } else {
        // 普通图层处理
        const newData = {
          ...currentLayer.data,
          x: Math.round(node.x()),
          y: Math.round(node.y()),
        };
        updateLayer(layerId, { data: newData });
      }
    } else {
      // 变换时不做任何处理，让Konva自然处理缩放
      // 只在onTransformEnd时更新数据
    }
  }, [layers, updateLayer]);
  
  // 节流处理拖拽，减少状态更新频率
  const handleTransform = useThrottle(handleTransformImmediate, 100);
  
  // 专门的拖拽处理函数
  const handleDrag = useCallback((layerId: string, node: Konva.Node) => {
    handleTransformImmediate(layerId, node, true);
  }, [handleTransformImmediate]);
  
  // 更新Transformer - 优化版本，减少不必要的重绘
  useEffect(() => {
    if (transformerRef.current) {
      const stage = stageRef.current;
      if (!stage) return;
      
      if (selectedId) {
        const selectedNode = stage.findOne(`#${selectedId}`);
        if (selectedNode) {
          transformerRef.current.nodes([selectedNode]);
        }
      } else {
        transformerRef.current.nodes([]);
      }
      
      // 只在必要时重绘
      if (transformerRef.current.nodes().length > 0) {
        transformerRef.current.getLayer()?.batchDraw();
      }
    }
  }, [selectedId]);
  
  // 处理Stage的cursor样式和拖拽状态
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    
    const container = stage.container();
    if (!container) return;
    
    // 更新基础cursor样式
    container.classList.remove('cursor-grab', 'cursor-default', 'cursor-grabbing', 'cursor-crosshair', 'cursor-text', 'cursor-pointer');
    if (selectedTool === 'move') {
      container.classList.add('cursor-grab');
    } else if (selectedTool === 'brush') {
      container.classList.add('cursor-crosshair');
    } else if (selectedTool === 'text') {
      container.classList.add('cursor-text');
    } else if (selectedTool === 'eyedropper') {
      container.classList.add('cursor-crosshair');
    } else if (selectedTool === 'crop') {
      container.classList.add('cursor-crosshair');
    } else if (selectedTool === 'select') {
      container.classList.add('cursor-pointer');
    } else {
      container.classList.add('cursor-default');
    }
    

    
    // 只在move工具时添加拖拽事件监听
    if (selectedTool === 'move') {
      const handleMouseDown = () => {
        container.classList.remove('cursor-grab');
        container.classList.add('cursor-grabbing');
      };
      
      const handleMouseUp = () => {
        container.classList.remove('cursor-grabbing');
        container.classList.add('cursor-grab');
      };
      
      container.addEventListener('mousedown', handleMouseDown);
      document.addEventListener('mouseup', handleMouseUp);
      
      return () => {
        container.removeEventListener('mousedown', handleMouseDown);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [selectedTool, selectedId]);
  
  return (
    <div style={{ width, height, overflow: 'hidden', position: 'relative' }}>
      <Stage
        ref={stageRef}
        width={width}
        height={height}
        scaleX={zoom}
        scaleY={zoom}
        x={pan.x}
        y={pan.y}
        // 性能优化配置
        pixelRatio={1}
        listening={true}
        // 减少重绘
        shouldOverdrawWholeArea={false}
        // 优化渲染
        clearBeforeDraw={true}
      >
        {/* 背景层 - 简化版本 */}
        <Layer>
          <Rect
            x={-6000}
            y={-6000}
            width={12000}
            height={12000}
            fill="#f8f9fa"
            listening={true}
            onClick={handleStageClickSimple}
            onTap={handleStageClickSimple}
          />
        </Layer>
        
        {/* 内容层 */}
        <Layer 
          listening={true}
          // 性能优化配置
          clearBeforeDraw={true}
        >
        {layers
          .filter(layer => layer.visible)
          .map(layer => {
            if (layer.type === 'image' && layer.data && images[layer.id]) {
              return (
                <ImageLayer
                  key={layer.id}
                  layer={layer}
                  image={images[layer.id]}
                  isSelected={selectedId === layer.id}
                  onSelect={() => handleLayerClick(layer.id)}
                  onTransform={(node) => handleTransform(layer.id, node)}
                  onDrag={(node) => handleDrag(layer.id, node)}
                  calculateGuides={calculateGuides}
                  clearGuides={clearGuides}
                />
              );
            } else if (layer.type === 'shape' && layer.data) {
              return (
                <ShapeLayer
                  key={layer.id}
                  layer={layer}
                  isSelected={selectedId === layer.id}
                  onSelect={() => handleLayerClick(layer.id)}
                  onTransform={(node) => handleTransform(layer.id, node)}
                  onDrag={(node) => handleDrag(layer.id, node)}
                />
              );
            } else if (layer.type === 'text' && layer.data) {
              return (
                <TextLayer
                  key={layer.id}
                  layer={layer}
                  isSelected={selectedId === layer.id}
                  onSelect={() => handleLayerClick(layer.id)}
                  onTransform={(node) => handleTransform(layer.id, node)}
                  onDrag={(node) => handleDrag(layer.id, node)}
                />
              );
            } else if (layer.type === 'brush' && layer.data) {
              return (
                <BrushLayer
                  key={layer.id}
                  layer={layer}
                  isSelected={selectedId === layer.id}
                  onSelect={() => handleLayerClick(layer.id)}
                  onTransform={(node) => handleTransform(layer.id, node)}
                  onDrag={(node) => handleDrag(layer.id, node)}
                  calculateGuides={calculateGuides}
                  clearGuides={clearGuides}
                />
              );
            }
            return null;
          })}
        
        {/* 画笔描边已作为BrushLayer在上面的图层循环中渲染 */}
        
        {/* 当前正在绘制的路径 */}
        {brushData.currentStroke && (
          <Line
            points={brushData.currentStroke.points}
            stroke={brushData.currentStroke.color}
            strokeWidth={brushData.currentStroke.strokeWidth}
            opacity={brushData.currentStroke.opacity}
            tension={0.5}
            lineCap="round"
            lineJoin="round"
            globalCompositeOperation="source-over"
            listening={false}
          />
        )}
        

        
        {/* Transformer for selected elements */}
        <Transformer
          ref={transformerRef}
          boundBoxFunc={(oldBox, newBox) => {
            // 限制最小尺寸
            if (newBox.width < 5 || newBox.height < 5) {
              return oldBox;
            }
            return newBox;
          }}
          borderStroke="#3b82f6"
          borderStrokeWidth={1}
          anchorStroke="#3b82f6"
          anchorStrokeWidth={1}
          anchorFill="#ffffff"
          anchorSize={5}
          anchorCornerRadius={1}
          rotateEnabled={true}
          enabledAnchors={['top-left', 'top-right', 'bottom-left', 'bottom-right']}
          listening={true}
          // 性能优化配置
          keepRatio={false}
          centeredScaling={false}
          // 减少重绘频率
          shouldOverdrawWholeArea={false}
          // 支持Line元素的变换
          ignoreStroke={false}
          padding={5}
          // 自定义锚点样式
          anchorStyleFunc={(anchor) => {
            // 为锚点添加样式
            anchor.cornerRadius(4);
            anchor.strokeWidth(2);
            anchor.stroke('#0066ff');
            anchor.fill('#ffffff');
          }}
          onTransformEnd={(e) => {
            // 变换结束时更新图层数据 - 保持简单，让Konva处理缩放
            const node = e.target;
            const transformer = transformerRef.current;
            if (transformer && transformer.nodes().length > 0) {
              const selectedNode = transformer.nodes()[0];
              const layerId = selectedNode.id();
              const layer = layers.find(l => l.id === layerId);
              if (layer) {
                // 简单更新位置和旋转，保持Konva的缩放状态
                updateLayer(layerId, {
                  data: {
                    ...layer.data,
                    x: selectedNode.x(),
                    y: selectedNode.y(),
                    scaleX: selectedNode.scaleX(),
                    scaleY: selectedNode.scaleY(),
                    rotation: selectedNode.rotation(),
                  }
                });
              }
            }
          }}
        />
      </Layer>
      
      {/* 智能辅助线层 */}
      <Layer>
        <SmartGuides 
          guides={guides}
          stageWidth={width}
          stageHeight={height}
        />
      </Layer>

    </Stage>
      
      {/* 工具组件 - 在Stage外部管理 */}
      <CropTool stageRef={stageRef} />
      <TextTool stageRef={stageRef} />
      <EyedropperTool stageRef={stageRef} />
      
      {/* 选中信息显示 - 优化版本 */}
      <PixelInfoDisplay 
        selectedId={selectedId}
        layers={layers}
        transformerRef={transformerRef}
        stageRef={stageRef}
      />
    </div>
  );
});

KonvaCanvas.displayName = 'KonvaCanvas';
export default KonvaCanvas;

// 像素信息显示组件 - 实时跟随选中图层
interface PixelInfoDisplayProps {
  selectedId: string;
  layers: any[];
  transformerRef: React.RefObject<Konva.Transformer>;
  stageRef: React.RefObject<Konva.Stage>;
}

function PixelInfoDisplay({ selectedId, layers, transformerRef, stageRef }: PixelInfoDisplayProps) {
  const [position, setPosition] = useState({ x: 0, y: 0, rotation: 0 });
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  
  // 实时更新位置和尺寸
  useEffect(() => {
    if (!selectedId) return;
    
    const selectedLayer = layers.find(layer => layer.id === selectedId);
    if (!selectedLayer || selectedLayer.type !== 'image') return;
    
    const updatePosition = () => {
      const transformer = transformerRef.current;
      const stage = stageRef.current;
      
      if (transformer && transformer.nodes().length > 0 && stage) {
        const node = transformer.nodes()[0];
        const stageBox = stage.container().getBoundingClientRect();
        
        // 获取图层的原始位置（未旋转时的左上角）
        const nodeX = node.x();
        const nodeY = node.y();
        const nodeRotation = node.rotation();
        
        // 计算舞台的变换
        const stageTransform = stage.getAbsoluteTransform();
        const point = stageTransform.point({ x: nodeX, y: nodeY });
        
        // 标签跟随图层旋转，但文字在倒置时翻转保持可读
        let textRotation = nodeRotation;
        const normalizedAngle = ((nodeRotation % 360) + 360) % 360;
        if (normalizedAngle > 90 && normalizedAngle < 270) {
          textRotation = nodeRotation + 180; // 文字翻转180度保持可读
        }
        
        // 固定在图层的原始左上角位置，文字翻转时调整位置
        let offsetX = 0;
        let offsetY = 0;
        
        // 当文字翻转时，需要调整位置偏移
        if (normalizedAngle > 90 && normalizedAngle < 270) {
          // 这里可能需要根据标签大小调整，先用固定值测试
          offsetX = 0;
          offsetY = 0;
        }
        
        setPosition({
          x: point.x - stageBox.left + offsetX,
          y: point.y - stageBox.top + offsetY,
          rotation: textRotation
        });
        
        // 计算当前显示的尺寸（考虑缩放）
        const scaleX = node.scaleX();
        const scaleY = node.scaleY();
        const originalWidth = selectedLayer.data.width;
        const originalHeight = selectedLayer.data.height;
        const currentWidth = Math.round(originalWidth * scaleX);
        const currentHeight = Math.round(originalHeight * scaleY);
        
        setDimensions({
          width: currentWidth,
          height: currentHeight
        });
      }
    };
    
    // 初始更新
    updatePosition();
    
    // 监听拖拽和变换事件
    const transformer = transformerRef.current;
    const stage = stageRef.current;
    
    if (transformer && stage) {
      const handleTransform = () => updatePosition();
      const handleDragMove = () => updatePosition();
      const handleTransformStart = () => updatePosition();
      const handleDragStart = () => updatePosition();
      
      // 监听transformer事件
      transformer.on('transform', handleTransform);
      transformer.on('dragmove', handleDragMove);
      transformer.on('transformstart', handleTransformStart);
      transformer.on('dragstart', handleDragStart);
      
      // 监听选中节点的事件
      const selectedNode = stage.findOne(`#${selectedId}`);
      if (selectedNode) {
        selectedNode.on('transform', handleTransform);
        selectedNode.on('dragmove', handleDragMove);
        selectedNode.on('transformstart', handleTransformStart);
        selectedNode.on('dragstart', handleDragStart);
      }
      
      return () => {
        // 清理transformer事件
        transformer.off('transform', handleTransform);
        transformer.off('dragmove', handleDragMove);
        transformer.off('transformstart', handleTransformStart);
        transformer.off('dragstart', handleDragStart);
        
        // 清理节点事件
        if (selectedNode) {
          selectedNode.off('transform', handleTransform);
          selectedNode.off('dragmove', handleDragMove);
          selectedNode.off('transformstart', handleTransformStart);
          selectedNode.off('dragstart', handleDragStart);
        }
      };
    }
  }, [selectedId, layers, transformerRef, stageRef]);
  
  if (!selectedId) return null;
  
  const selectedLayer = layers.find(layer => layer.id === selectedId);
  if (!selectedLayer || selectedLayer.type !== 'image') return null;
  
  return (
    <div
      style={{
        position: 'absolute',
        left: position.x + 'px',
        top: position.y + 'px',
        background: 'rgba(59, 130, 246, 0.9)',
        color: 'white',
        padding: '3px 6px',
        borderRadius: '6px',
        fontSize: '11px',
        fontFamily: 'monospace',
        pointerEvents: 'none',
        zIndex: 1000,
        transform: `translateY(-100%) rotate(${position.rotation}deg)`,
        marginTop: '-8px',
        transformOrigin: 'bottom left',
        transition: 'none' // 禁用过渡动画，确保实时跟随
      }}
    >
      {dimensions.width} × {dimensions.height}
    </div>
  );
}

interface ImageLayerProps {
  layer: any;
  image: HTMLImageElement;
  isSelected: boolean;
  onSelect: () => void;
  onTransform: (node: Konva.Node) => void;
  onDrag: (node: Konva.Node) => void;
  calculateGuides?: (node: Konva.Node) => void;
  clearGuides?: () => void;
}

// 图片图层组件 - 优化版本
function ImageLayer({ layer, image, isSelected, onSelect, onTransform, onDrag, calculateGuides, clearGuides }: ImageLayerProps) {
  const imageRef = useRef<Konva.Image>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [filteredImage, setFilteredImage] = useState<HTMLImageElement | null>(null);
  const dragPositionRef = useRef({ x: layer.data.x, y: layer.data.y });
  const dragStartTimeRef = useRef<number>(0);
  const isDraggingRef = useRef<boolean>(false);
  const { selectedTool } = useCanvasStore();
  
  // 应用图像滤镜
  useEffect(() => {
    if (layer.adjustments) {
      const hasAdjustments = Object.values(layer.adjustments).some(value => value !== 0);
      
      if (hasAdjustments) {
        // 应用滤镜
        ImageFilters.createFilteredImage(image, layer.adjustments).then(setFilteredImage);
      } else {
        // 没有调整，使用原图
        setFilteredImage(null);
      }
    } else {
      setFilteredImage(null);
    }
  }, [image, layer.adjustments]);

  // 移除自动cache，只在需要时缓存
  useEffect(() => {
    if (imageRef.current && layer.opacity < 1) {
      // 只在有透明度时才缓存
      imageRef.current.cache();
      imageRef.current.getLayer()?.batchDraw();
    }
  }, [layer.opacity]);
  
  // 管理阴影状态 - 优化性能
  useEffect(() => {
    if (imageRef.current && !isDragging) {
      // 移除阴影效果，避免颜色污染
    }
  }, [isSelected, isDragging]);
  
  // 优化拖拽处理 - 使用节流减少更新频率
  const handleDragMove = useCallback(
    rafThrottle((e: Konva.KonvaEventObject<DragEvent>) => {
      // 在拖拽过程中不更新状态，只记录位置
      dragPositionRef.current = {
        x: e.target.x(),
        y: e.target.y()
      };
      
      // 计算智能辅助线
      if (calculateGuides) {
        calculateGuides(e.target);
      }
      
      // 拖拽时禁用阴影以提高性能
      if (imageRef.current) {
        // 移除阴影效果，避免颜色污染
      }
    }),
    [calculateGuides]
  );
  
  const handleDragEnd = useCallback((e: Konva.KonvaEventObject<DragEvent>) => {
    setIsDragging(false);
    isDraggingRef.current = false;
    
    // 禁用拖拽
    if (imageRef.current) {
      imageRef.current.draggable(false);
    }
    
    // 清除智能辅助线
    if (clearGuides) {
      clearGuides();
    }
    
    // 计算拖拽时间，用于性能分析
    const dragDuration = performance.now() - dragStartTimeRef.current;
    if (dragDuration > 100) { // 如果拖拽时间超过100ms，记录性能警告
      console.warn(`Drag operation took ${dragDuration.toFixed(2)}ms`);
    }
    
    // 拖拽时只更新位置，不重置缩放
    const node = e.target;
    onDrag(node);
    
    // 移除阴影效果，避免颜色污染
  }, [onDrag, isSelected, clearGuides]);
  
  // 处理鼠标悬停
  const handleMouseEnter = useCallback(() => {
    setIsHovered(true);
  }, []);
  
  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
  }, []);
  
  // 处理鼠标按下 - 选中图层并启用拖拽
  const handleMouseDown = useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
    if (selectedTool === 'select') {
      e.cancelBubble = true;
      
      // 如果还没选中，先选中
      if (!isSelected) {
        onSelect();
      }
      
      // 只启用拖拽，不立即开始拖拽
      if (imageRef.current) {
        imageRef.current.draggable(true);
      }
    }
  }, [selectedTool, isSelected, onSelect]);

  // 处理鼠标松开 - 确保禁用拖拽
  const handleMouseUp = useCallback(() => {
    if (imageRef.current) {
      imageRef.current.draggable(false);
    }
  }, []);
  
    return (
    <Group>
      {/* 悬停高亮边框 - 使用实时位置 */}
      {isHovered && !isSelected && (
        <Rect
          x={layer.data.x}
          y={layer.data.y}
          width={layer.data.width}
          height={layer.data.height}
          rotation={layer.data.rotation}
          scaleX={layer.data.scaleX || 1}
          scaleY={layer.data.scaleY || 1}
          fill="transparent"
          stroke="#0066ff"
          strokeWidth={1}
          listening={false}
        />
      )}
      <KonvaImage
        ref={imageRef}
        id={layer.id}
        image={filteredImage || image}
        x={layer.data.x}
        y={layer.data.y}
        width={layer.data.width}
        height={layer.data.height}
        rotation={layer.data.rotation}
        scaleX={layer.data.scaleX || 1}
        scaleY={layer.data.scaleY || 1}
        opacity={layer.opacity}
        draggable={false}
        onClick={(e) => {
          e.cancelBubble = true;
          onSelect();
        }}
        onTap={(e) => {
          e.cancelBubble = true;
          onSelect();
        }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onDragStart={() => {
          setIsDragging(true);
          isDraggingRef.current = true;
          dragStartTimeRef.current = performance.now();
          dragPositionRef.current = { x: layer.data.x, y: layer.data.y };
          
          // 移除阴影效果，避免颜色污染
          
          // 拖拽时优化性能
          // 注意：Transformer的隐藏/显示在主组件中处理
        }}
        onDragMove={handleDragMove}
        onDragEnd={handleDragEnd}
        // 添加性能优化
        perfectDrawEnabled={false}
        listening={true}
      />
    </Group>
  );
}

interface ShapeLayerProps {
  layer: any;
  isSelected: boolean;
  onSelect: () => void;
  onTransform: (node: Konva.Node) => void;
  onDrag: (node: Konva.Node) => void;
}

function ShapeLayer({ layer, isSelected, onSelect, onTransform, onDrag }: ShapeLayerProps) {
  const shapeRef = useRef<Konva.Shape>(null);
  const [isHovered, setIsHovered] = useState(false);
  const { selectedTool } = useCanvasStore();
  
  // 处理鼠标悬停
  const handleMouseEnter = useCallback(() => {
    setIsHovered(true);
  }, []);
  
  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
  }, []);
  
  // 处理鼠标按下 - 选中图层并启用拖拽
  const handleMouseDown = useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
    if (selectedTool === 'select') {
      e.cancelBubble = true;
      
      // 如果还没选中，先选中
      if (!isSelected) {
        onSelect();
      }
      
      // 只启用拖拽，不立即开始拖拽
      if (shapeRef.current) {
        shapeRef.current.draggable(true);
      }
    }
  }, [selectedTool, isSelected, onSelect]);

  // 处理鼠标松开 - 确保禁用拖拽
  const handleMouseUp = useCallback(() => {
    if (shapeRef.current) {
      shapeRef.current.draggable(false);
    }
  }, []);
  
  const commonProps = {
    id: layer.id,
    x: layer.data.x,
    y: layer.data.y,
    rotation: layer.data.rotation,
    scaleX: layer.data.scaleX,
    scaleY: layer.data.scaleY,
    opacity: layer.opacity,
    draggable: false,
    onClick: (e: any) => {
      e.cancelBubble = true;
      // 移除重复的选中逻辑，只在onMouseDown中处理
    },
    onTap: (e: any) => {
      e.cancelBubble = true;
      // 移除重复的选中逻辑，只在onMouseDown中处理
    },
    onMouseEnter: handleMouseEnter,
    onMouseLeave: handleMouseLeave,
    onMouseDown: handleMouseDown,
    onMouseUp: handleMouseUp,
    onDragEnd: (e: any) => {
      // 禁用拖拽
      if (shapeRef.current) {
        shapeRef.current.draggable(false);
      }
      onDrag(e.target);
    },
    // 移除阴影效果，避免颜色污染
  };
  
  if (layer.data.type === 'rectangle') {
    return (
      <Group>
        {/* 悬停高亮边框 */}
        {isHovered && !isSelected && (
          <Rect
            x={layer.data.x}
            y={layer.data.y}
            width={layer.data.width}
            height={layer.data.height}
            rotation={layer.data.rotation}
            scaleX={layer.data.scaleX}
            scaleY={layer.data.scaleY}
            fill="transparent"
            stroke="#0066ff"
            strokeWidth={1}
            listening={false}
          />
        )}
        <Rect
          ref={shapeRef as any}
          {...commonProps}
          width={layer.data.width}
          height={layer.data.height}
          fill={layer.data.fill}
          stroke={layer.data.stroke}
          strokeWidth={layer.data.strokeWidth}
        />
      </Group>
    );
  } else if (layer.data.type === 'circle') {
    return (
      <Group>
        {/* 悬停高亮边框 */}
        {isHovered && !isSelected && (
          <Circle
            x={layer.data.x}
            y={layer.data.y}
            radius={layer.data.width / 2}
            rotation={layer.data.rotation}
            scaleX={layer.data.scaleX}
            scaleY={layer.data.scaleY}
            fill="transparent"
            stroke="#0066ff"
            strokeWidth={1}
            listening={false}
          />
        )}
        <Circle
          ref={shapeRef as any}
          {...commonProps}
          radius={layer.data.width / 2}
          fill={layer.data.fill}
          stroke={layer.data.stroke}
          strokeWidth={layer.data.strokeWidth}
        />
      </Group>
    );
  }
  return null;
}

interface TextLayerProps {
  layer: any;
  isSelected: boolean;
  onSelect: () => void;
  onTransform: (node: Konva.Node) => void;
  onDrag: (node: Konva.Node) => void;
}

function TextLayer({ layer, isSelected, onSelect, onTransform, onDrag }: TextLayerProps) {
  const textRef = useRef<Konva.Text>(null);
  const clickTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isEditingRef = useRef(false);
  const [isHovered, setIsHovered] = useState(false);
  const { selectedTool, updateLayer, setTextEditing } = useCanvasStore();
  
  // 清理定时器
  useEffect(() => {
    return () => {
      if (clickTimeoutRef.current) {
        clearTimeout(clickTimeoutRef.current);
      }
    };
  }, []);
  
  const handleClick = (e: Konva.KonvaEventObject<MouseEvent>) => {
    // 如果正在编辑，不处理点击事件
    if (isEditingRef.current) {
      return;
    }
    
    console.log('TextLayer: 单击事件');
    
    // 清除之前的定时器
    if (clickTimeoutRef.current) {
      clearTimeout(clickTimeoutRef.current);
      clickTimeoutRef.current = null;
      
      // 这是双击
      console.log('TextLayer: 检测到双击');
      handleDblClick(e);
      return;
    }
    
    // 设置定时器检测双击
    clickTimeoutRef.current = setTimeout(() => {
      console.log('TextLayer: 单击确认');
      onSelect();
      clickTimeoutRef.current = null;
    }, 300);
  };
  
  // 处理鼠标悬停
  const handleMouseEnter = useCallback(() => {
    setIsHovered(true);
  }, []);
  
  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
  }, []);
  
  // 处理鼠标按下 - 选中图层并启用拖拽
  const handleMouseDown = useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
    if (selectedTool === 'select') {
      e.cancelBubble = true;
      
      // 如果还没选中，先选中
      if (!isSelected) {
        onSelect();
      }
      
      // 只启用拖拽，不立即开始拖拽
      if (textRef.current) {
        textRef.current.draggable(true);
      }
    }
  }, [selectedTool, isSelected, onSelect]);

  // 处理鼠标松开 - 确保禁用拖拽
  const handleMouseUp = useCallback(() => {
    if (textRef.current) {
      textRef.current.draggable(false);
    }
  }, []);
  
  const handleDblClick = (e: Konva.KonvaEventObject<MouseEvent>) => {
    console.log('TextLayer: 双击事件触发', selectedTool, e.target);
    
    // 阻止事件冒泡
    e.cancelBubble = true;
    e.evt.stopPropagation();
    
    // 在select工具或text工具状态下都可以编辑
    if (selectedTool !== 'select' && selectedTool !== 'text') {
      console.log('TextLayer: 当前不是select或text工具，无法编辑');
      return;
    }
    
    const textNode = textRef.current;
    if (!textNode) {
      console.log('TextLayer: textNode不存在');
      return;
    }
    
    console.log('TextLayer: 开始创建编辑框');
    
    // 设置编辑状态
    isEditingRef.current = true;
    setTextEditing(true);
    
    // 创建文本输入框
    const stage = textNode.getStage();
    if (!stage) return;
    
    const stageBox = stage.container().getBoundingClientRect();
    
    // 获取文本节点的原始位置（不考虑旋转）
    const textX = textNode.x();
    const textY = textNode.y();
    
    // 考虑画布的缩放和平移
    const scale = stage.scaleX();
    const pan = stage.position();
    
    const areaPosition = {
      x: stageBox.left + (textX - pan.x) * scale,
      y: stageBox.top + (textY - pan.y) * scale,
    };
    
    // 创建临时的textarea
    const textarea = document.createElement('textarea');
    document.body.appendChild(textarea);
    console.log('TextLayer: textarea已创建并添加到DOM');
    
    textarea.value = textNode.text();
    textarea.style.position = 'absolute';
    textarea.style.top = areaPosition.y + 'px';
    textarea.style.left = areaPosition.x + 'px';
    // 获取文本节点的实际尺寸（考虑缩放）
    const textWidth = textNode.width() * textNode.scaleX();
    const textHeight = textNode.height() * textNode.scaleY();
    
    textarea.style.width = Math.max(textWidth * scale, 50) + 'px';
    textarea.style.height = Math.max(textHeight * scale, 20) + 'px';
    textarea.style.fontSize = (textNode.fontSize() * scale) + 'px';
    textarea.style.fontFamily = textNode.fontFamily();
    textarea.style.border = '2px solid #0066ff';
    textarea.style.padding = '4px';
    textarea.style.margin = '0px';
    textarea.style.overflow = 'visible';
    textarea.style.background = 'rgba(255, 255, 255, 0.98)';
    textarea.style.outline = 'none';
    textarea.style.resize = 'none';
    textarea.style.lineHeight = '1.2';
    textarea.style.transformOrigin = 'left top';
    textarea.style.zIndex = '1000';
    textarea.style.minHeight = '24px';
    textarea.style.minWidth = '60px';
    
    // 计算旋转
    const rotation = textNode.rotation();
    let transform = '';
    if (rotation) {
      transform += 'rotateZ(' + rotation + 'deg)';
    }
    
    const px = 0;
    const py = 0;
    const isFirefox = navigator.userAgent.toLowerCase().indexOf('firefox') > -1;
    if (isFirefox) {
      transform += 'translateX(' + px + 'px) translateY(' + py + 'px)';
    } else {
      transform += 'translateY(' + py + 'px) translateX(' + px + 'px)';
    }
    
    textarea.style.transform = transform;
    
    // 隐藏原文本节点
    textNode.hide();
    textNode.getLayer()?.batchDraw();
    
    textarea.focus();
    textarea.select();
    
    const removeTextarea = () => {
      textNode.show();
      textNode.getLayer()?.batchDraw();
      // 检查 textarea 是否还在 DOM 中
      if (document.body.contains(textarea)) {
        document.body.removeChild(textarea);
      }
      // 重置编辑状态
      isEditingRef.current = false;
      setTextEditing(false);
    };
    
    const setTextareaWidth = (newWidth: number) => {
      if (!newWidth) {
        newWidth = textNode.text().length * textNode.fontSize() * scale;
      }
      textarea.style.width = newWidth + 'px';
    };
    
    textarea.addEventListener('keydown', (e) => {
      // 按ESC键取消编辑
      if (e.key === 'Escape') {
        removeTextarea();
      }
      // 按Enter键完成编辑
      if (e.key === 'Enter' && !e.shiftKey) {
        textNode.text(textarea.value);
        updateLayer(layer.id, { data: { ...layer.data, text: textarea.value } });
        removeTextarea();
      }
    });
    
    textarea.addEventListener('blur', () => {
      textNode.text(textarea.value);
      updateLayer(layer.id, { data: { ...layer.data, text: textarea.value } });
      removeTextarea();
    });
    
    textarea.addEventListener('input', () => {
      const nodeScale = textNode.scaleX();
      const textWidth = textNode.width() * nodeScale;
      setTextareaWidth(textWidth * scale);
      textarea.style.height = 'auto';
      textarea.style.height = Math.max(textarea.scrollHeight, 24) + 'px';
    });
  };
  
    return (
    <Group>
      {/* 悬停高亮边框 */}
      {isHovered && !isSelected && (
        <Rect
          x={layer.data.x}
          y={layer.data.y}
          width={layer.data.width || 100}
          height={layer.data.height || 30}
          rotation={layer.data.rotation}
          scaleX={layer.data.scaleX}
          scaleY={layer.data.scaleY}
          fill="transparent"
          stroke="#0066ff"
          strokeWidth={1}
          listening={false}
        />
      )}
      <Text
        ref={textRef}
        id={layer.id}
        x={layer.data.x}
        y={layer.data.y}
        text={layer.data.text}
        fontSize={layer.data.fontSize}
        fontFamily={layer.data.fontFamily}
        fill={layer.data.fill}
        rotation={layer.data.rotation}
        scaleX={layer.data.scaleX}
        scaleY={layer.data.scaleY}
        opacity={layer.opacity}
        draggable={false}
        onClick={(e) => {
          e.cancelBubble = true;
          onSelect();
        }}
        onTap={(e) => {
          e.cancelBubble = true;
          onSelect();
        }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onDragEnd={(e) => {
          // 禁用拖拽
          if (textRef.current) {
            textRef.current.draggable(false);
          }
          onDrag(e.target);
        }}
        onTransformEnd={(e) => {
          onTransform(e.target);
        }}
        // 移除阴影效果，避免颜色污染
      />
    </Group>
  );
}

interface BrushLayerProps {
  layer: any;
  isSelected: boolean;
  onSelect: () => void;
  onTransform?: (node: Konva.Node) => void;
  onDrag?: (node: Konva.Node) => void;
  calculateGuides?: (node: Konva.Node) => void;
  clearGuides?: () => void;
}

function BrushLayer({ layer, isSelected, onSelect, onTransform, onDrag, calculateGuides, clearGuides }: BrushLayerProps) {
  const lineRef = useRef<Konva.Line>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const { selectedTool } = useCanvasStore();
  
  // 处理鼠标悬停
  const handleMouseEnter = useCallback(() => {
    setIsHovered(true);
  }, []);
  
  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
  }, []);
  
  // 拖拽处理
  const handleDragMove = useCallback((e: Konva.KonvaEventObject<DragEvent>) => {
    if (calculateGuides) {
      calculateGuides(e.target);
    }
  }, [calculateGuides]);
  
  const handleDragEnd = useCallback((e: Konva.KonvaEventObject<DragEvent>) => {
    setIsDragging(false);
    if (clearGuides) {
      clearGuides();
    }
    if (onDrag) {
      onDrag(e.target);
    }
  }, [onDrag, clearGuides]);
  
  const handleDragStart = useCallback(() => {
    setIsDragging(true);
  }, []);
  
  return (
    <Group
      id={layer.id}
      draggable={false}
      onClick={(e) => {
        e.cancelBubble = true;
        onSelect();
      }}
      onTap={(e) => {
        e.cancelBubble = true;
        onSelect();
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseDown={(e) => {
        if (selectedTool === 'select') {
          e.cancelBubble = true;
          
          // 如果还没选中，先选中
          if (!isSelected) {
            onSelect();
          }
          
          // 只启用拖拽，不立即开始拖拽
          const group = e.target.getParent();
          if (group) {
            group.draggable(true);
          }
        }
      }}
      onMouseUp={(e) => {
        // 确保禁用拖拽
        const group = e.target.getParent();
        if (group) {
          group.draggable(false);
        }
      }}
      onDragStart={handleDragStart}
      onDragMove={handleDragMove}
      onDragEnd={(e) => {
        setIsDragging(false);
        // 禁用拖拽
        const group = e.target.getParent();
        if (group) {
          group.draggable(false);
        }
        if (clearGuides) {
          clearGuides();
        }
        if (onDrag) {
          onDrag(e.target);
        }
      }}
      listening={true}
    >
      {/* 悬停高亮边框 */}
      {isHovered && !isSelected && (
        <Rect
          x={Math.min(...layer.data.points.filter((_: number, i: number) => i % 2 === 0)) - 5}
          y={Math.min(...layer.data.points.filter((_: number, i: number) => i % 2 === 1)) - 5}
          width={Math.max(...layer.data.points.filter((_: number, i: number) => i % 2 === 0)) - 
                 Math.min(...layer.data.points.filter((_: number, i: number) => i % 2 === 0)) + 10}
          height={Math.max(...layer.data.points.filter((_: number, i: number) => i % 2 === 1)) - 
                  Math.min(...layer.data.points.filter((_: number, i: number) => i % 2 === 1)) + 10}
          fill="transparent"
          stroke="#0066ff"
          strokeWidth={1}
          listening={false}
        />
      )}
      {/* 透明的拖拽区域 - 扩大选择范围 */}
      <Rect
        x={Math.min(...layer.data.points.filter((_: number, i: number) => i % 2 === 0)) - 10}
        y={Math.min(...layer.data.points.filter((_: number, i: number) => i % 2 === 1)) - 10}
        width={Math.max(...layer.data.points.filter((_: number, i: number) => i % 2 === 0)) - 
               Math.min(...layer.data.points.filter((_: number, i: number) => i % 2 === 0)) + 20}
        height={Math.max(...layer.data.points.filter((_: number, i: number) => i % 2 === 1)) - 
                Math.min(...layer.data.points.filter((_: number, i: number) => i % 2 === 1)) + 20}
        fill="transparent"
        stroke="transparent"
        strokeWidth={0}
        listening={false}
      />
      <Line
        ref={lineRef}
        points={layer.data.points}
        stroke={layer.data.color}
        strokeWidth={layer.data.strokeWidth}
        tension={0.5}
        lineCap="round"
        lineJoin="round"
        opacity={layer.opacity}
        // 移除阴影效果，避免颜色污染
        globalCompositeOperation="source-over"
        // 性能优化
        perfectDrawEnabled={false}
        listening={false} // Group处理交互
      />
    </Group>
  );
}