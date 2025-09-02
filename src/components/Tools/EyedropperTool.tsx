import { useCallback } from 'react';
import { useCanvasStore } from '@/stores/canvasStore';
import Konva from 'konva';

interface EyedropperToolProps {
  stageRef: React.RefObject<Konva.Stage>;
}

export default function EyedropperTool({ stageRef }: EyedropperToolProps) {
  const { selectedTool } = useCanvasStore();
  
  const handleStageClick = useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
    if (selectedTool !== 'eyedropper') return;
    
    const stage = e.target.getStage();
    if (!stage) return;
    
    // 获取点击位置
    const pos = stage.getPointerPosition();
    if (!pos) return;
    
    try {
      // 获取stage的canvas元素
      const canvas = stage.container().querySelector('canvas');
      if (!canvas) {
        console.error('找不到canvas元素');
        return;
      }
      
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        console.error('无法获取canvas上下文');
        return;
      }
      
      // 获取像素数据
      const imageData = ctx.getImageData(pos.x, pos.y, 1, 1);
      const pixel = imageData.data;
      
      // 转换为十六进制颜色
      const r = pixel[0];
      const g = pixel[1];
      const b = pixel[2];
      const color = `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
      
      console.log('取色结果:', color);
      
      // 显示取色结果
      const notification = document.createElement('div');
      notification.innerHTML = `
        <div style="
          position: fixed;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          background: white;
          padding: 16px;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
          z-index: 1000;
          display: flex;
          align-items: center;
          gap: 8px;
        ">
          <div style="
            width: 24px;
            height: 24px;
            background-color: ${color};
            border: 1px solid #ccc;
            border-radius: 4px;
          "></div>
          <span style="font-family: monospace;">${color}</span>
        </div>
      `;
      
      document.body.appendChild(notification);
      
      // 复制到剪贴板
      navigator.clipboard.writeText(color).then(() => {
        console.log('颜色已复制到剪贴板:', color);
      });
      
      // 2秒后移除通知
      setTimeout(() => {
        if (document.body.contains(notification)) {
          document.body.removeChild(notification);
        }
      }, 2000);
    } catch (error) {
      console.error('取色失败:', error);
    }
  }, [selectedTool]);
  
  // 绑定事件到stage
  const stage = stageRef.current;
  if (stage && selectedTool === 'eyedropper') {
    stage.off('click tap');
    stage.on('click tap', handleStageClick);
    
    // 设置鼠标样式
    stage.container().style.cursor = 'crosshair';
  } else if (stage) {
    stage.container().style.cursor = 'default';
  }
  
  return null; // 取色器工具不需要渲染任何内容
}



