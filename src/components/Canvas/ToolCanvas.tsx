import { useRef, useEffect } from 'react';
import { Stage, Layer } from 'react-konva';
import { useCanvasStore } from '@/stores/canvasStore';
import BrushTool from '@/components/Tools/BrushTool';
// import EraserTool from '@/components/Tools/EraserTool'; // 已移除橡皮擦功能
import CropTool from '@/components/Tools/CropTool';
import Konva from 'konva';

interface ToolCanvasProps {
  width: number;
  height: number;
  mainStageRef: React.RefObject<Konva.Stage>;
}

export default function ToolCanvas({ width, height, mainStageRef }: ToolCanvasProps) {
  const toolStageRef = useRef<Konva.Stage>(null);
  const { selectedTool, zoom, pan } = useCanvasStore();
  
  // 同步主画布的变换
  useEffect(() => {
    const toolStage = toolStageRef.current;
    if (toolStage) {
      toolStage.scaleX(zoom);
      toolStage.scaleY(zoom);
      toolStage.x(pan.x);
      toolStage.y(pan.y);
      toolStage.batchDraw();
    }
  }, [zoom, pan]);
  
  return (
    <div 
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: selectedTool === 'select' || selectedTool === 'move' ? 'none' : 'auto',
        zIndex: 10,
      }}
    >
      <Stage
        ref={toolStageRef}
        width={width}
        height={height}
        scaleX={zoom}
        scaleY={zoom}
        x={pan.x}
        y={pan.y}
      >
        <Layer>
          {/* 画笔工具渲染层 */}
          <BrushTool stageRef={toolStageRef} />
          
                     {/* 橡皮擦工具渲染层 - 已移除 */}
           {/* <EraserTool stageRef={toolStageRef} /> */}
          
          {/* 裁剪工具渲染层 */}
          <CropTool stageRef={toolStageRef} />
        </Layer>
      </Stage>
    </div>
  );
}



