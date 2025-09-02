import { useState } from 'react';
import { 
  DocumentArrowDownIcon, 
  DocumentArrowUpIcon,
  Cog6ToothIcon,
  UserCircleIcon,
  ArrowUturnLeftIcon,
  ArrowUturnRightIcon,
  PlayIcon,
} from '@heroicons/react/24/outline';
import { useCanvasStore } from '@/stores/canvasStore';
import { useAIStore } from '@/stores/aiStore';
import Button from '@/components/UI/Button';

const TopBar = () => {
  const { canUndo, canRedo, undo, redo, layers } = useCanvasStore();
  const { togglePanel, isOpen: aiPanelOpen } = useAIStore();
  const [showUserMenu, setShowUserMenu] = useState(false);
  
  const handleSave = () => {
    // TODO: 实现保存功能
    console.log('保存项目');
  };
  
  const handleExport = () => {
    // TODO: 实现导出功能
    console.log('导出图片');
  };
  
  return (
    <div className="absolute top-4 left-4 z-30">
      <div className="bg-white/95 backdrop-blur-sm rounded-xl shadow-lg border border-gray-200 px-3 py-1.5">
        <div className="flex items-center space-x-2">
          {/* Logo */}
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xs">AI</span>
            </div>
          </div>
          
          {/* 分隔线 */}
          <div className="w-px h-4 bg-gray-300" />
          
          {/* 撤销重做 - 仅在可用时显示 */}
          {(canUndo() || canRedo()) && (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={undo}
                disabled={!canUndo()}
                className="p-1"
                title="撤销 (Ctrl+Z)"
              >
                <ArrowUturnLeftIcon className="w-4 h-4" />
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={redo}
                disabled={!canRedo()}
                className="p-1"
                title="重做 (Ctrl+Y)"
              >
                <ArrowUturnRightIcon className="w-4 h-4" />
              </Button>
              
              <div className="w-px h-6 bg-gray-300" />
            </>
          )}
          
          {/* AI面板切换 */}
          <Button
            variant={aiPanelOpen ? "primary" : "ghost"}
            size="sm"
            onClick={togglePanel}
            className="p-1.5"
            title="AI助手"
          >
            <PlayIcon className="w-4 h-4" />
          </Button>
          
          {/* 导出按钮 - 仅在有内容时显示 */}
          {layers.length > 0 && (
            <>
              <div className="w-px h-6 bg-gray-300" />
              <Button
                variant="ghost"
                size="sm"
                onClick={handleExport}
                className="p-1"
                title="导出"
              >
                <DocumentArrowUpIcon className="w-4 h-4" />
              </Button>
            </>
          )}
          
          {/* 更多选项 */}
          <div className="relative">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="p-1.5"
              title="更多选项"
            >
              <Cog6ToothIcon className="w-4 h-4" />
            </Button>
            
            {showUserMenu && (
              <div className="absolute right-0 top-full mt-2 w-40 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg border border-gray-200 py-2 z-50">
                <button 
                  onClick={handleSave}
                  className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50 rounded-lg mx-1 flex items-center space-x-2"
                >
                  <DocumentArrowDownIcon className="w-4 h-4" />
                  <span>保存</span>
                </button>
                <button className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50 rounded-lg mx-1">
                  快捷键
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TopBar;

