import { useCanvasStore } from '@/stores/canvasStore';
import { useToolStore } from '@/stores/toolStore';
import { 
  PaintBrushIcon,
  SparklesIcon,
  XMarkIcon,
  ArrowPathIcon,
  SwatchIcon,
  EyeIcon,
} from '@heroicons/react/24/outline';

export default function ToolSettingsPanel() {
  const { selectedTool, setSelectedToolAndClearSelection } = useCanvasStore();
  const { 
    brushSettings, 
    eraserSettings, 
    setBrushSettings, 
    setEraserSettings 
  } = useToolStore();
  
  const handleClose = () => {
    setSelectedToolAndClearSelection('select');
  };
  
  if (selectedTool === 'brush') {
    return (
      <div className="bg-white/95 backdrop-blur-sm rounded-xl shadow-lg border border-gray-200 p-3 w-64 slide-down">
        {/* 标题栏 */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <PaintBrushIcon className="w-4 h-4 text-gray-600" />
            <h3 className="text-xs font-medium text-gray-800">画笔</h3>
          </div>
          <div className="flex items-center space-x-1">
            <button 
              onClick={() => setBrushSettings({ size: 10, opacity: 1, color: '#000000' })}
              className="p-1 hover:bg-gray-100 rounded-lg hover-scale transition-all duration-200"
              title="重置"
            >
              <ArrowPathIcon className="w-3 h-3 text-gray-500" />
            </button>
            <button 
              onClick={handleClose}
              className="p-1 hover:bg-gray-100 rounded-lg hover-scale transition-all duration-200"
              title="关闭"
            >
              <XMarkIcon className="w-3 h-3 text-gray-500" />
            </button>
          </div>
        </div>

        {/* 设置项 */}
        <div className="space-y-3">
          {/* 大小 */}
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 flex items-center justify-center">
              <div className="w-3 h-3 bg-gray-600 rounded-full"></div>
            </div>
            <div className="flex-1">
              <input
                type="range"
                min={1}
                max={100}
                value={brushSettings.size}
                onChange={(e) => setBrushSettings({ size: parseInt(e.target.value) })}
                className="w-full appearance-none cursor-pointer slider"
              />
            </div>
            <div className="w-8 text-xs text-gray-500 text-center">
              {brushSettings.size}
            </div>
          </div>
          
          {/* 透明度 */}
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 flex items-center justify-center">
              <EyeIcon className="w-3 h-3 text-gray-600" />
            </div>
            <div className="flex-1">
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(brushSettings.opacity * 100)}
                onChange={(e) => setBrushSettings({ opacity: parseInt(e.target.value) / 100 })}
                className="w-full appearance-none cursor-pointer slider"
              />
            </div>
            <div className="w-8 text-xs text-gray-500 text-center">
              {Math.round(brushSettings.opacity * 100)}%
            </div>
          </div>
          
          {/* 颜色 */}
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 flex items-center justify-center">
              <SwatchIcon className="w-3 h-3 text-gray-600" />
            </div>
            <div className="flex-1 flex items-center space-x-2">
              <input
                type="color"
                value={brushSettings.color}
                onChange={(e) => setBrushSettings({ color: e.target.value })}
                className="w-8 h-6 rounded border border-gray-200 cursor-pointer"
              />
              <div className="text-xs text-gray-500 font-mono">
                {brushSettings.color.toUpperCase()}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  return null;
}