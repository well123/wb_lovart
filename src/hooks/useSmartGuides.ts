import { useState, useCallback } from 'react';
import Konva from 'konva';

interface GuideLineData {
  id: string;
  points: number[];
  type: 'center' | 'align' | 'edge';
  direction: 'horizontal' | 'vertical';
}

interface UseSmartGuidesProps {
  stageWidth: number;
  stageHeight: number;
  layers: any[];
  selectedId: string;
}

export const useSmartGuides = ({ stageWidth, stageHeight, layers, selectedId }: UseSmartGuidesProps) => {
  const [guides, setGuides] = useState<GuideLineData[]>([]);
  const [snapThreshold] = useState(5); // 对齐阈值，像素

  const calculateGuides = useCallback((draggedNode: Konva.Node) => {
    if (!draggedNode || !selectedId) {
      setGuides([]);
      return;
    }

    const newGuides: GuideLineData[] = [];
    const draggedBox = draggedNode.getClientRect();
    const draggedCenterX = draggedBox.x + draggedBox.width / 2;
    const draggedCenterY = draggedBox.y + draggedBox.height / 2;

    // 画布中心线
    const canvasCenterX = stageWidth / 2;
    const canvasCenterY = stageHeight / 2;

    // 检查与画布中心的对齐
    if (Math.abs(draggedCenterX - canvasCenterX) < snapThreshold) {
      newGuides.push({
        id: 'canvas-center-v',
        points: [canvasCenterX, 0, canvasCenterX, stageHeight],
        type: 'center',
        direction: 'vertical'
      });
    }

    if (Math.abs(draggedCenterY - canvasCenterY) < snapThreshold) {
      newGuides.push({
        id: 'canvas-center-h',
        points: [0, canvasCenterY, stageWidth, canvasCenterY],
        type: 'center',
        direction: 'horizontal'
      });
    }

    // 检查与其他图层的对齐
    const otherLayers = layers.filter(layer => layer.id !== selectedId && layer.type === 'image');
    
    otherLayers.forEach((layer, index) => {
      const otherBox = {
        x: layer.data.x,
        y: layer.data.y,
        width: layer.data.width * (layer.data.scaleX || 1),
        height: layer.data.height * (layer.data.scaleY || 1)
      };
      
      const otherCenterX = otherBox.x + otherBox.width / 2;
      const otherCenterY = otherBox.y + otherBox.height / 2;
      const otherLeft = otherBox.x;
      const otherRight = otherBox.x + otherBox.width;
      const otherTop = otherBox.y;
      const otherBottom = otherBox.y + otherBox.height;

      // 垂直对齐检查
      // 中心对齐
      if (Math.abs(draggedCenterX - otherCenterX) < snapThreshold) {
        newGuides.push({
          id: `align-center-v-${index}`,
          points: [
            otherCenterX, 
            Math.min(draggedBox.y, otherBox.y) - 20, 
            otherCenterX, 
            Math.max(draggedBox.y + draggedBox.height, otherBox.y + otherBox.height) + 20
          ],
          type: 'align',
          direction: 'vertical'
        });
      }

      // 左边对齐
      if (Math.abs(draggedBox.x - otherLeft) < snapThreshold) {
        newGuides.push({
          id: `align-left-${index}`,
          points: [
            otherLeft, 
            Math.min(draggedBox.y, otherBox.y) - 20, 
            otherLeft, 
            Math.max(draggedBox.y + draggedBox.height, otherBox.y + otherBox.height) + 20
          ],
          type: 'align',
          direction: 'vertical'
        });
      }

      // 右边对齐
      if (Math.abs(draggedBox.x + draggedBox.width - otherRight) < snapThreshold) {
        newGuides.push({
          id: `align-right-${index}`,
          points: [
            otherRight, 
            Math.min(draggedBox.y, otherBox.y) - 20, 
            otherRight, 
            Math.max(draggedBox.y + draggedBox.height, otherBox.y + otherBox.height) + 20
          ],
          type: 'align',
          direction: 'vertical'
        });
      }

      // 水平对齐检查
      // 中心对齐
      if (Math.abs(draggedCenterY - otherCenterY) < snapThreshold) {
        newGuides.push({
          id: `align-center-h-${index}`,
          points: [
            Math.min(draggedBox.x, otherBox.x) - 20, 
            otherCenterY, 
            Math.max(draggedBox.x + draggedBox.width, otherBox.x + otherBox.width) + 20, 
            otherCenterY
          ],
          type: 'align',
          direction: 'horizontal'
        });
      }

      // 顶部对齐
      if (Math.abs(draggedBox.y - otherTop) < snapThreshold) {
        newGuides.push({
          id: `align-top-${index}`,
          points: [
            Math.min(draggedBox.x, otherBox.x) - 20, 
            otherTop, 
            Math.max(draggedBox.x + draggedBox.width, otherBox.x + otherBox.width) + 20, 
            otherTop
          ],
          type: 'align',
          direction: 'horizontal'
        });
      }

      // 底部对齐
      if (Math.abs(draggedBox.y + draggedBox.height - otherBottom) < snapThreshold) {
        newGuides.push({
          id: `align-bottom-${index}`,
          points: [
            Math.min(draggedBox.x, otherBox.x) - 20, 
            otherBottom, 
            Math.max(draggedBox.x + draggedBox.width, otherBox.x + otherBox.width) + 20, 
            otherBottom
          ],
          type: 'align',
          direction: 'horizontal'
        });
      }
    });

    // 检查与画布边缘的对齐
    // 左边缘
    if (Math.abs(draggedBox.x) < snapThreshold) {
      newGuides.push({
        id: 'canvas-left',
        points: [0, draggedBox.y - 20, 0, draggedBox.y + draggedBox.height + 20],
        type: 'edge',
        direction: 'vertical'
      });
    }

    // 右边缘
    if (Math.abs(draggedBox.x + draggedBox.width - stageWidth) < snapThreshold) {
      newGuides.push({
        id: 'canvas-right',
        points: [stageWidth, draggedBox.y - 20, stageWidth, draggedBox.y + draggedBox.height + 20],
        type: 'edge',
        direction: 'vertical'
      });
    }

    // 顶部边缘
    if (Math.abs(draggedBox.y) < snapThreshold) {
      newGuides.push({
        id: 'canvas-top',
        points: [draggedBox.x - 20, 0, draggedBox.x + draggedBox.width + 20, 0],
        type: 'edge',
        direction: 'horizontal'
      });
    }

    // 底部边缘
    if (Math.abs(draggedBox.y + draggedBox.height - stageHeight) < snapThreshold) {
      newGuides.push({
        id: 'canvas-bottom',
        points: [draggedBox.x - 20, stageHeight, draggedBox.x + draggedBox.width + 20, stageHeight],
        type: 'edge',
        direction: 'horizontal'
      });
    }

    setGuides(newGuides);
  }, [stageWidth, stageHeight, layers, selectedId, snapThreshold]);

  const clearGuides = useCallback(() => {
    setGuides([]);
  }, []);

  return {
    guides,
    calculateGuides,
    clearGuides,
    snapThreshold
  };
};

export default useSmartGuides;
