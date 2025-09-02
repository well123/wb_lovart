import { useState, useEffect } from 'react';
import Head from 'next/head';
import dynamic from 'next/dynamic';
import { useCanvasStore } from '@/stores/canvasStore';
import { useAIStore } from '@/stores/aiStore';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import TopBar from '@/components/UI/TopBar';
import ToolbarPanel from '@/components/Toolbar/ToolbarPanel';
import LayerPanel from '@/components/Panels/LayerPanel';
import PropertiesPanel from '@/components/Panels/PropertiesPanel';
import ImageEditPanel from '@/components/Panels/ImageEditPanel';
import ToolSettingsPanel from '@/components/Panels/ToolSettingsPanel';
import WelcomeModal from '@/components/UI/WelcomeModal';
import PerformanceMonitor from '@/components/UI/PerformanceMonitor';
import LoadingSpinner from '@/components/UI/LoadingSpinner';
import SceneTabs from '@/components/UI/SceneTabs';
import { Square3Stack3DIcon } from '@heroicons/react/24/outline';

// 动态导入画布组件，避免SSR问题
const CanvasContainer = dynamic(
  () => import('@/components/Canvas/CanvasContainer'),
  { 
    ssr: false,
    loading: () => <LoadingSpinner />
  }
);

const AIPanel = dynamic(
  () => import('@/components/AI/AIPanel'),
  { 
    ssr: false,
    loading: () => <div className="w-96 h-full bg-white/95 backdrop-blur-sm" />
  }
);

export default function Editor() {
  const [isLoading, setIsLoading] = useState(true);
  const [showWelcome, setShowWelcome] = useState(false);
  const [showLayers, setShowLayers] = useState(false);
  const [showImageEdit, setShowImageEdit] = useState(false);
  const [showProperties, setShowProperties] = useState(false);
  const { selectedTool, selectedLayerId, layers, zoom, setZoom, setPan, canvasSize } = useCanvasStore();
  const { isOpen: aiPanelOpen } = useAIStore();
  
  // 聚焦到图层区域的函数
  const focusToLayers = () => {
    if (layers.length === 0) {
      // 如果没有图层，重置到默认视图
      setZoom(1);
      setPan({ x: 0, y: 0 });
      return;
    }
    
    // 计算所有图层的边界
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    
    layers.forEach(layer => {
      if (layer.data) {
        const x = layer.data.x || 0;
        const y = layer.data.y || 0;
        const width = layer.data.width || 100;
        const height = layer.data.height || 100;
        
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x + width);
        maxY = Math.max(maxY, y + height);
      }
    });
    
    // 如果找到了有效的边界
    if (minX !== Infinity && minY !== Infinity) {
      const contentWidth = maxX - minX;
      const contentHeight = maxY - minY;
      const contentCenterX = minX + contentWidth / 2;
      const contentCenterY = minY + contentHeight / 2;
      

      
      // 使用实际的视口尺寸（假设为1200x800，这是常见的画布尺寸）
      const viewportWidth = 1200;
      const viewportHeight = 800;
      
      // 计算合适的缩放比例，留一些边距
      const scaleX = (viewportWidth * 0.8) / contentWidth;
      const scaleY = (viewportHeight * 0.8) / contentHeight;
      const newZoom = Math.min(scaleX, scaleY, 2); // 最大缩放2倍
      const finalZoom = Math.max(newZoom, 0.1);
      
      // 计算新的平移位置，使内容居中
      const newPanX = viewportWidth / 2 - contentCenterX * finalZoom;
      const newPanY = viewportHeight / 2 - contentCenterY * finalZoom;
      
      // 平滑动画到新位置
      setZoom(finalZoom);
      setPan({ x: newPanX, y: newPanY });
    }
  };
  
  // 启用键盘快捷键
  useKeyboardShortcuts();
  
  useEffect(() => {
    // 模拟加载过程
    const timer = setTimeout(() => {
      setIsLoading(false);
      // 如果没有图层，显示欢迎模态框
      if (layers.length === 0) {
        setShowWelcome(false);
      }
    }, 1000);
    
    return () => clearTimeout(timer);
  }, []);
  
  // 监听图层变化，如果添加了图层就关闭欢迎模态框
  useEffect(() => {
    if (layers.length > 0 && showWelcome) {
      setShowWelcome(false);
    }
  }, [layers.length, showWelcome]);
  
  if (isLoading) {
    return (
      <div className="h-screen bg-canvas-bg flex items-center justify-center">
        <LoadingSpinner size="large" />
      </div>
    );
  }
  
  return (
    <>
      <Head>
        <title>AI图像编辑器 - 专业在线编辑</title>
        <meta name="description" content="功能强大的AI图像编辑器，支持智能抠图、AI生图等功能" />
      </Head>
      
      <div className="h-screen bg-canvas-bg overflow-hidden relative">
        {/* 浮动顶部工具栏 */}
        <TopBar />
        
        {/* 顶部场景标签栏 */}
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-30">
          <SceneTabs />
        </div>

        {/* 主工作区 - 全屏 */}
        <div className="flex h-screen">
          {/* 右上角工具面板 */}
          <div className="absolute right-2 top-4 z-20">
            <ToolbarPanel 
              showImageEdit={showImageEdit}
              setShowImageEdit={setShowImageEdit}
              showProperties={showProperties}
              setShowProperties={setShowProperties}
            />
          </div>
          
          {/* 右侧工具设置面板 - 仅在需要工具设置时显示 */}
          {selectedTool === 'brush' && (
            <div className="absolute right-14 top-4 z-20">
              <ToolSettingsPanel />
            </div>
          )}
          
          {/* 主画布区域 */}
          <div className="flex-1 relative">
            <CanvasContainer />
          </div>
          

          

          
          {/* 右侧图像编辑面板 - 仅在需要时显示 */}
          {showImageEdit && selectedLayerId && layers.find(l => l.id === selectedLayerId && l.type === 'image') && (
            <div className="absolute right-14 top-4 z-20">
              <ImageEditPanel />
            </div>
          )}
          
          {/* 右侧属性面板 - 仅在需要时显示 */}
          {showProperties && selectedLayerId && (
            <div className="absolute right-14 bottom-4 z-20">
              <PropertiesPanel />
            </div>
          )}
          
          {/* 右侧AI对话面板 */}
          {aiPanelOpen && (
            <div className="absolute right-2 bottom-4 z-30">
              <AIPanel />
            </div>
          )}
        </div>
        
        {/* 左下角控制区域 */}
        <div className="absolute bottom-4 left-4 z-20">
          <div className="flex items-center space-x-2">
            {/* 缩放信息 */}
            <div 
              className="bg-black/10 backdrop-blur-sm rounded-md px-1.5 py-0.5 cursor-pointer hover:bg-black/20 transition-colors"
              onClick={() => focusToLayers()}
              title="点击聚焦到图层"
            >
              <span className="text-gray-600 text-xs font-medium">
                {Math.round(zoom * 100)}%
              </span>
            </div>
            
            {/* 分隔点 */}
            <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
            
            {/* 图层按钮 */}
            <div className="floating-panel-compact p-1.5 w-10 flex flex-col items-center justify-center">
              <button
                onClick={() => setShowLayers(!showLayers)}
                className={`tool-button-small ${showLayers ? 'active' : ''}`}
                title="图层面板"
              >
                <Square3Stack3DIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
          
          {/* 图层面板 */}
          {showLayers && (
            <div className="absolute left-0 bottom-12">
              <LayerPanel />
            </div>
          )}
        </div>

        {/* 快捷键提示 - 仅在有选中内容时显示 */}
        {selectedLayerId && (
          <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 z-10">
            <div className="bg-black/10 backdrop-blur-sm rounded-md px-2 py-1 text-white text-xs">
              {selectedTool} | {layers.find(l => l.id === selectedLayerId)?.name || '未知图层'}
            </div>
          </div>
        )}
        
        {/* 欢迎模态框 */}
        <WelcomeModal 
          isOpen={showWelcome} 
          onClose={() => setShowWelcome(false)} 
        />
        
        {/* 性能监控器（仅开发环境） */}
        {/* <PerformanceMonitor show={process.env.NODE_ENV === 'development'} /> */}
      </div>
    </>
  );
}
