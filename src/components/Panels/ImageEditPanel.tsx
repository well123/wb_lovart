import { useState } from 'react';
import { useCanvasStore } from '@/stores/canvasStore';
import { ImageProcessor } from '@/utils/imageProcessing';
import { 
  PhotoIcon,
  XMarkIcon,
  ArrowPathIcon,
  SunIcon,
  EyeIcon,
  SwatchIcon,
  FireIcon,
  SparklesIcon,
  CameraIcon,
} from '@heroicons/react/24/outline';

export default function ImageEditPanel() {
  const { selectedLayerId, layers, updateLayer } = useCanvasStore();
  const [isProcessing, setIsProcessing] = useState(false);
  const [adjustments, setAdjustments] = useState({
    brightness: 0,
    contrast: 0,
    saturation: 0,
    blur: 0,
    hue: 0,
    warmth: 0,
  });
  
  const selectedLayer = layers.find(layer => layer.id === selectedLayerId);
  const isImageLayer = selectedLayer?.type === 'image';
  
  if (!isImageLayer || !selectedLayer) {
    return null;
  }

  const handleAdjustmentChange = (key: string, value: number) => {
    setAdjustments(prev => ({ ...prev, [key]: value }));
    // TODO: 实现实时图像处理
  };

  const resetAdjustments = () => {
    setAdjustments({
      brightness: 0,
      contrast: 0,
      saturation: 0,
      blur: 0,
      hue: 0,
      warmth: 0,
    });
  };

  return (
    <div className="bg-white/95 backdrop-blur-sm rounded-xl shadow-lg border border-gray-200 p-3 w-64">
      {/* 标题栏 */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <PhotoIcon className="w-4 h-4 text-gray-600" />
          <h3 className="text-xs font-medium text-gray-800">图像</h3>
        </div>
        <div className="flex items-center space-x-1">
          <button 
            onClick={resetAdjustments}
            className="p-1 hover:bg-gray-100 rounded-lg"
            title="重置"
          >
            <ArrowPathIcon className="w-3 h-3 text-gray-500" />
          </button>
          <button className="p-1 hover:bg-gray-100 rounded-lg">
            <XMarkIcon className="w-3 h-3 text-gray-500" />
          </button>
        </div>
      </div>

      {/* 调整项 */}
      <div className="space-y-3">
        {/* 亮度 */}
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 flex items-center justify-center">
            <SunIcon className="w-3 h-3 text-gray-600" />
          </div>
          <div className="flex-1">
            <input
              type="range"
              min={-100}
              max={100}
              value={adjustments.brightness}
              onChange={(e) => handleAdjustmentChange('brightness', parseInt(e.target.value))}
              className="w-full appearance-none cursor-pointer slider"
            />
          </div>
          <div className="w-8 text-xs text-gray-500 text-center">
            {adjustments.brightness}
          </div>
        </div>
        
        {/* 对比度 */}
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 flex items-center justify-center">
            <EyeIcon className="w-3 h-3 text-gray-600" />
          </div>
          <div className="flex-1">
            <input
              type="range"
              min={-100}
              max={100}
              value={adjustments.contrast}
              onChange={(e) => handleAdjustmentChange('contrast', parseInt(e.target.value))}
              className="w-full appearance-none cursor-pointer slider"
            />
          </div>
          <div className="w-8 text-xs text-gray-500 text-center">
            {adjustments.contrast}
          </div>
        </div>
        
        {/* 饱和度 */}
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 flex items-center justify-center">
            <SwatchIcon className="w-3 h-3 text-gray-600" />
          </div>
          <div className="flex-1">
            <input
              type="range"
              min={-100}
              max={100}
              value={adjustments.saturation}
              onChange={(e) => handleAdjustmentChange('saturation', parseInt(e.target.value))}
              className="w-full appearance-none cursor-pointer slider"
            />
          </div>
          <div className="w-8 text-xs text-gray-500 text-center">
            {adjustments.saturation}
          </div>
        </div>
        
        {/* 暖调 */}
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 flex items-center justify-center">
            <FireIcon className="w-3 h-3 text-gray-600" />
          </div>
          <div className="flex-1">
            <input
              type="range"
              min={-100}
              max={100}
              value={adjustments.warmth}
              onChange={(e) => handleAdjustmentChange('warmth', parseInt(e.target.value))}
              className="w-full appearance-none cursor-pointer slider"
            />
          </div>
          <div className="w-8 text-xs text-gray-500 text-center">
            {adjustments.warmth}
          </div>
        </div>
        
        {/* 色相 */}
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 flex items-center justify-center">
            <SparklesIcon className="w-3 h-3 text-gray-600" />
          </div>
          <div className="flex-1">
            <input
              type="range"
              min={-180}
              max={180}
              value={adjustments.hue}
              onChange={(e) => handleAdjustmentChange('hue', parseInt(e.target.value))}
              className="w-full appearance-none cursor-pointer slider"
            />
          </div>
          <div className="w-8 text-xs text-gray-500 text-center">
            {adjustments.hue}
          </div>
        </div>
        
        {/* 模糊 */}
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 flex items-center justify-center">
            <CameraIcon className="w-3 h-3 text-gray-600" />
          </div>
          <div className="flex-1">
            <input
              type="range"
              min={0}
              max={20}
              value={adjustments.blur}
              onChange={(e) => handleAdjustmentChange('blur', parseInt(e.target.value))}
              className="w-full appearance-none cursor-pointer slider"
            />
          </div>
          <div className="w-8 text-xs text-gray-500 text-center">
            {adjustments.blur}
          </div>
        </div>
      </div>

      {isProcessing && (
        <div className="mt-3 flex items-center justify-center text-xs text-gray-500">
          <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-500 mr-2"></div>
          处理中...
        </div>
      )}
    </div>
  );
}