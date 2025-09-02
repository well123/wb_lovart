import { useState, useCallback, useRef, useEffect } from 'react';
import { Text } from 'react-konva';
import { useCanvasStore } from '@/stores/canvasStore';
import { createTextLayer } from '@/utils/sampleData';
import Konva from 'konva';

interface TextToolProps {
  stageRef: React.RefObject<Konva.Stage>;
}

export default function TextTool({ stageRef }: TextToolProps) {
  const [isAdding, setIsAdding] = useState(false);
  const { selectedTool, addLayer, isTextEditing } = useCanvasStore();
  
  // 检查是否有正在编辑的 textarea
  const isAnyTextEditing = () => {
    const textareas = document.querySelectorAll('textarea');
    for (let i = 0; i < textareas.length; i++) {
      const textarea = textareas[i] as HTMLTextAreaElement;
      // 检查是否是我们的编辑文本框（zIndex为1000且在body中）
      if (textarea.style.zIndex === '1000' && 
          document.body.contains(textarea) && 
          textarea.style.position === 'absolute') {
        return true;
      }
    }
    return false;
  };
  
  const handleStageClick = useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
    if (selectedTool !== 'text') return;
    
    // 如果正在编辑文字，不创建新图层
    if (isTextEditing || isAnyTextEditing()) {
      console.log('TextTool: 正在编辑文字，不创建新图层');
      e.cancelBubble = true;
      e.evt.stopPropagation();
      return;
    }
    
    // 阻止事件冒泡
    e.cancelBubble = true;
    e.evt.stopPropagation();
    
    // 如果点击的是stage本身（背景）
    if (e.target === e.target.getStage()) {
      const pos = e.target.getStage()?.getPointerPosition();
      if (pos) {
        console.log('TextTool: 添加文字图层', pos);
        // 创建新的文字图层
        const textLayer = createTextLayer('点击编辑文字');
        textLayer.data.x = pos.x;
        textLayer.data.y = pos.y;
        textLayer.data.fontSize = 24; // 确保使用固定字体大小
        
        addLayer(textLayer);
        setIsAdding(false);
      }
    }
  }, [selectedTool, addLayer, isTextEditing, isAnyTextEditing]);
  

  
  // 绑定事件到stage
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    
    if (selectedTool === 'text') {
      // 清理其他工具的事件监听器
      stage.off('click tap');
      stage.on('click tap', handleStageClick);
      
      // 设置鼠标样式
      const container = stage.container();
      if (container) {
        container.style.cursor = 'text';
      }
    } else {
      // 清理事件监听器
      stage.off('click tap');
      
      // 重置鼠标样式
      const container = stage.container();
      if (container) {
        container.style.cursor = 'default';
      }
    }
    
    return () => {
      stage.off('click tap');
    };
  }, [selectedTool, handleStageClick]);
  
  return null; // 文字工具不需要渲染任何内容
}



