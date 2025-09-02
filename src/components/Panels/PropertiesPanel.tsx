import { useState } from 'react';
import { useCanvasStore } from '@/stores/canvasStore';
import { 
  ArrowPathIcon,
  XMarkIcon,
  SwatchIcon,
  EyeIcon,
  SunIcon,
  SparklesIcon,
  FireIcon,
  CameraIcon,
  AdjustmentsHorizontalIcon,
  ArrowUturnLeftIcon,
} from '@heroicons/react/24/outline';

export default function PropertiesPanel() {
  const { selectedLayerId, layers, updateLayer } = useCanvasStore();
  const selectedLayer = layers.find(layer => layer.id === selectedLayerId);
  
  // 获取调整属性，如果没有则使用默认值
  const adjustments = selectedLayer?.adjustments || {
    hue: 0,
    saturation: 0,
    brightness: 0,
    contrast: 0,
    exposure: 0,
    temperature: 0,
    shadows: 0,
    highlights: 0
  };
  
  // 更新调整属性的函数
  const updateAdjustment = (key: string, value: number) => {
    if (!selectedLayer) return;
    
    const newAdjustments = {
      ...adjustments,
      [key]: value
    };
    
    updateLayer(selectedLayer.id, { adjustments: newAdjustments });
  };
  
  // 重置所有调整
  const resetAdjustments = () => {
    if (!selectedLayer) return;
    
    const defaultAdjustments = {
      hue: 0,
      saturation: 0,
      brightness: 0,
      contrast: 0,
      exposure: 0,
      temperature: 0,
      shadows: 0,
      highlights: 0
    };
    
    updateLayer(selectedLayer.id, { adjustments: defaultAdjustments });
  };
  
  if (!selectedLayer) {
    return null;
  }

  return (
    <div className="bg-white/95 backdrop-blur-sm rounded-xl shadow-lg border border-gray-200 p-3 w-64 slide-right">
      {/* 标题栏 */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <AdjustmentsHorizontalIcon className="w-4 h-4 text-gray-600" />
          <h3 className="text-xs font-medium text-gray-800">属性</h3>
        </div>
        <div className="flex items-center space-x-1">
          <button 
            onClick={resetAdjustments}
            className="p-1 hover:bg-gray-100 rounded-lg hover-scale transition-all duration-200"
            title="重置所有调整"
          >
            <ArrowUturnLeftIcon className="w-3 h-3 text-gray-500" />
          </button>
          <button className="p-1 hover:bg-gray-100 rounded-lg hover-scale transition-all duration-200">
            <XMarkIcon className="w-3 h-3 text-gray-500" />
          </button>
        </div>
      </div>

      {/* 调整项 */}
      <div className="space-y-3">
        {/* 色调 */}
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 flex items-center justify-center">
            <SwatchIcon className="w-3 h-3 text-gray-600" />
          </div>
          <div className="flex-1">
            <input
              type="range"
              min={-100}
              max={100}
              value={adjustments.hue}
              onChange={(e) => updateAdjustment('hue', parseInt(e.target.value))}
              className="w-full appearance-none cursor-pointer slider"
            />
          </div>
          <div className="w-8 text-xs text-gray-500 text-center">
            {adjustments.hue}
          </div>
        </div>
        
        {/* 饱和度 */}
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 flex items-center justify-center">
            <EyeIcon className="w-3 h-3 text-gray-600" />
          </div>
          <div className="flex-1">
            <input
              type="range"
              min={-100}
              max={100}
              value={adjustments.saturation}
              onChange={(e) => updateAdjustment('saturation', parseInt(e.target.value))}
              className="w-full appearance-none cursor-pointer slider"
            />
          </div>
          <div className="w-8 text-xs text-gray-500 text-center">
            {adjustments.saturation}
          </div>
        </div>
        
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
              onChange={(e) => updateAdjustment('brightness', parseInt(e.target.value))}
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
              onChange={(e) => updateAdjustment('contrast', parseInt(e.target.value))}
              className="w-full appearance-none cursor-pointer slider"
            />
          </div>
          <div className="w-8 text-xs text-gray-500 text-center">
            {adjustments.contrast}
          </div>
        </div>
        
        {/* 曝光 */}
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 flex items-center justify-center">
            <CameraIcon className="w-3 h-3 text-gray-600" />
          </div>
          <div className="flex-1">
            <input
              type="range"
              min={-200}
              max={200}
              value={adjustments.exposure}
              onChange={(e) => updateAdjustment('exposure', parseInt(e.target.value))}
              className="w-full appearance-none cursor-pointer slider"
            />
          </div>
          <div className="w-8 text-xs text-gray-500 text-center">
            {adjustments.exposure}
          </div>
        </div>
        
        {/* 色温 */}
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 flex items-center justify-center">
            <FireIcon className="w-3 h-3 text-gray-600" />
          </div>
          <div className="flex-1">
            <input
              type="range"
              min={-100}
              max={100}
              value={adjustments.temperature}
              onChange={(e) => updateAdjustment('temperature', parseInt(e.target.value))}
              className="w-full appearance-none cursor-pointer slider"
            />
          </div>
          <div className="w-8 text-xs text-gray-500 text-center">
            {adjustments.temperature}
          </div>
        </div>
        
        {/* 阴影 */}
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 flex items-center justify-center">
            <SunIcon className="w-3 h-3 text-gray-600" />
          </div>
          <div className="flex-1">
            <input
              type="range"
              min={-100}
              max={100}
              value={adjustments.shadows}
              onChange={(e) => updateAdjustment('shadows', parseInt(e.target.value))}
              className="w-full appearance-none cursor-pointer slider"
            />
          </div>
          <div className="w-8 text-xs text-gray-500 text-center">
            {adjustments.shadows}
          </div>
        </div>
        
        {/* 高光 */}
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 flex items-center justify-center">
            <SparklesIcon className="w-3 h-3 text-gray-600" />
          </div>
          <div className="flex-1">
            <input
              type="range"
              min={-100}
              max={100}
              value={adjustments.highlights}
              onChange={(e) => updateAdjustment('highlights', parseInt(e.target.value))}
              className="w-full appearance-none cursor-pointer slider"
            />
          </div>
          <div className="w-8 text-xs text-gray-500 text-center">
            {adjustments.highlights}
          </div>
        </div>
        
        {/* 透明度 - 使用现有功能 */}
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 flex items-center justify-center">
            <EyeIcon className="w-3 h-3 text-gray-600" />
          </div>
          <div className="flex-1">
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(selectedLayer.opacity * 100)}
              onChange={(e) => {
                updateLayer(selectedLayer.id, { opacity: parseInt(e.target.value) / 100 });
              }}
              className="w-full appearance-none cursor-pointer slider"
            />
          </div>
          <div className="w-8 text-xs text-gray-500 text-center">
            {Math.round(selectedLayer.opacity * 100)}%
          </div>
        </div>
      </div>
    </div>
  );
}