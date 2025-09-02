import { 
  CursorArrowRaysIcon,
  HandRaisedIcon,
  ScissorsIcon,
  PaintBrushIcon,
  SparklesIcon,
  DocumentTextIcon,
  Square3Stack3DIcon,
  EyeDropperIcon,
  MagnifyingGlassPlusIcon,
  AdjustmentsHorizontalIcon,
  Cog6ToothIcon,
} from '@heroicons/react/24/outline';
import { useCanvasStore } from '@/stores/canvasStore';
import { Tool } from '@/types';

interface ToolbarPanelProps {
  showImageEdit: boolean;
  setShowImageEdit: (show: boolean) => void;
  showProperties: boolean;
  setShowProperties: (show: boolean) => void;
}

// 核心工具 - 始终可见
const coreTools = [
  { id: 'select' as Tool, name: '选择', icon: CursorArrowRaysIcon, shortcut: 'V' },
  { id: 'move' as Tool, name: '移动', icon: HandRaisedIcon, shortcut: 'H' },
  { id: 'text' as Tool, name: '文字', icon: DocumentTextIcon, shortcut: 'T' },
  { id: 'shape' as Tool, name: '形状', icon: Square3Stack3DIcon, shortcut: 'U' },
];

// 高级工具 - 按需显示
const advancedTools = [
  { id: 'crop' as Tool, name: '裁剪', icon: ScissorsIcon, shortcut: 'C' },
  { id: 'brush' as Tool, name: '画笔', icon: PaintBrushIcon, shortcut: 'B' },
  { id: 'eyedropper' as Tool, name: '取色器', icon: EyeDropperIcon, shortcut: 'I' },
];

export default function ToolbarPanel({ 
  showImageEdit, 
  setShowImageEdit, 
  showProperties, 
  setShowProperties 
}: ToolbarPanelProps) {
  const { selectedTool, setSelectedToolAndClearSelection, layers, selectedLayerId } = useCanvasStore();
  
  // 根据当前状态决定显示哪些工具
  const selectedLayer = layers.find(layer => layer.id === selectedLayerId);
  const hasImageLayer = selectedLayer?.type === 'image';
  const hasAnyLayer = layers.length > 0;
  
  // 基础工具始终显示
  const availableTools = [...coreTools];
  
  // 根据上下文添加高级工具
  if (hasImageLayer) {
    availableTools.push(
      advancedTools.find(t => t.id === 'crop')!,
      advancedTools.find(t => t.id === 'eyedropper')!
    );
  }
  
  if (hasAnyLayer) {
    availableTools.push(
      advancedTools.find(t => t.id === 'brush')!
    );
  }
  
  return (
    <div className="floating-panel-compact p-1.5 w-10 flex flex-col items-center justify-center slide-left">
      <div className="flex flex-col space-y-0.5 items-center">
        {availableTools.map((tool) => {
          const Icon = tool.icon;
          const isActive = selectedTool === tool.id;
          
          return (
            <button
              key={tool.id}
              onClick={() => setSelectedToolAndClearSelection(tool.id)}
              className={`tool-button-small hover-scale ${isActive ? 'active' : ''}`}
              title={`${tool.name} (${tool.shortcut})`}
            >
              <Icon className="w-4 h-4" />
            </button>
          );
        })}
        
        {/* 分隔线 */}
        <div className="w-6 h-px bg-gray-300 my-1" />
        
        {/* 面板控制按钮 */}
        {hasImageLayer && (
          <button
            onClick={() => setShowImageEdit(!showImageEdit)}
            className={`tool-button-small ${showImageEdit ? 'active' : ''}`}
            title="图像编辑面板"
          >
            <AdjustmentsHorizontalIcon className="w-4 h-4" />
          </button>
        )}
        
        {hasAnyLayer && (
          <button
            onClick={() => setShowProperties(!showProperties)}
            className={`tool-button-small ${showProperties ? 'active' : ''}`}
            title="属性面板"
          >
            <Cog6ToothIcon className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}



