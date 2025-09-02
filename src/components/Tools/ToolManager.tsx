import { useRef } from 'react';
import { useCanvasStore } from '@/stores/canvasStore';
import BrushTool from '@/components/Tools/BrushTool';
import CropTool from '@/components/Tools/CropTool';
import TextTool from '@/components/Tools/TextTool';
import EyedropperTool from '@/components/Tools/EyedropperTool';
import ZoomTool from '@/components/Tools/ZoomTool';
import Konva from 'konva';

interface ToolManagerProps {
  stageRef: React.RefObject<Konva.Stage>;
}

export default function ToolManager({ stageRef }: ToolManagerProps) {
  const { selectedTool } = useCanvasStore();
  
  return (
    <>
      {/* 画笔工具 */}
      <BrushTool stageRef={stageRef} />
      
      {/* 橡皮擦工具 - 已移除 */}
      {/* <EraserTool stageRef={stageRef} /> */}
      
      {/* 裁剪工具 */}
      <CropTool stageRef={stageRef} />
      
      {/* 文字工具 */}
      <TextTool stageRef={stageRef} />
      
      {/* 取色器工具 */}
      <EyedropperTool stageRef={stageRef} />
      
      {/* 缩放工具 */}
      <ZoomTool stageRef={stageRef} />
    </>
  );
}
