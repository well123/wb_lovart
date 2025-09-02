import { useState } from 'react';
import { useCanvasStore } from '@/stores/canvasStore';
import { sampleLayers, createShapeLayer, createTextLayer } from '@/utils/sampleData';
import { 
  XMarkIcon,
  PhotoIcon,
  Square3Stack3DIcon,
  DocumentTextIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline';
import Button from '@/components/UI/Button';

interface WelcomeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function WelcomeModal({ isOpen, onClose }: WelcomeModalProps) {
  const { addLayer } = useCanvasStore();
  
  const handleAddSampleImages = () => {
    sampleLayers.forEach(layer => addLayer(layer));
    onClose();
  };
  
  const handleAddSampleShapes = () => {
    addLayer(createShapeLayer('rectangle'));
    addLayer(createShapeLayer('circle'));
    onClose();
  };
  
  const handleAddSampleText = () => {
    addLayer(createTextLayer('欢迎使用AI图像编辑器'));
    addLayer(createTextLayer('开始你的创作之旅'));
    onClose();
  };
  
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 fade-in">
      <div className="bg-white/95 backdrop-blur-sm rounded-xl shadow-lg border border-gray-200 p-6 w-96 max-w-[90vw] scale-in">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-800">欢迎使用AI图像编辑器</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-200 rounded"
          >
            <XMarkIcon className="w-4 h-4" />
          </button>
        </div>
        
        <p className="text-gray-600 mb-6 text-sm">
          选择一个选项来开始你的创作，或者直接关闭此窗口开始空白创作。
        </p>
        
        <div className="space-y-2">
          <Button
            onClick={handleAddSampleImages}
            className="w-full flex items-center justify-start space-x-2 p-3 hover-lift"
            variant="ghost"
          >
            <PhotoIcon className="w-5 h-5 text-blue-600" />
            <div className="text-left">
              <div className="font-medium text-sm">添加示例图片</div>
              <div className="text-xs text-gray-500">加载一些示例图片来体验编辑功能</div>
            </div>
          </Button>
          
          <Button
            onClick={handleAddSampleShapes}
            className="w-full flex items-center justify-start space-x-2 p-3 hover-lift"
            variant="ghost"
          >
            <Square3Stack3DIcon className="w-5 h-5 text-green-600" />
            <div className="text-left">
              <div className="font-medium text-sm">添加形状</div>
              <div className="text-xs text-gray-500">创建一些基础形状来开始设计</div>
            </div>
          </Button>
          
          <Button
            onClick={handleAddSampleText}
            className="w-full flex items-center justify-start space-x-2 p-3 hover-lift"
            variant="ghost"
          >
            <DocumentTextIcon className="w-5 h-5 text-purple-600" />
            <div className="text-left">
              <div className="font-medium text-sm">添加文字</div>
              <div className="text-xs text-gray-500">添加一些文字元素</div>
            </div>
          </Button>
          
          <div className="border-t pt-2 mt-3">
            <Button
              onClick={onClose}
              variant="secondary"
              className="w-full"
            >
              跳过，开始空白创作
            </Button>
          </div>
        </div>
        
        <div className="mt-3 p-2 bg-blue-50 rounded-md">
          <div className="text-xs font-medium text-blue-800 mb-1">📌 快捷键提示</div>
          <div className="text-xs text-gray-600">
            V - 选择工具 | H - 移动工具<br />
            Ctrl+Z - 撤销 | Ctrl+Y - 重做<br />
            Delete - 删除图层
          </div>
        </div>
      </div>
    </div>
  );
}



