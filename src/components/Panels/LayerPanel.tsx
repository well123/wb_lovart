import { useState } from 'react';
import { 
  EyeIcon,
  EyeSlashIcon,
  LockClosedIcon,
  LockOpenIcon,
  TrashIcon,
  DocumentDuplicateIcon,
  PlusIcon,
  Square3Stack3DIcon,
  ChevronDownIcon,
} from '@heroicons/react/24/outline';
import { useCanvasStore } from '@/stores/canvasStore';
import { Layer } from '@/types';
import Button from '@/components/UI/Button';
import { createShapeLayer, createTextLayer } from '@/utils/sampleData';

export default function LayerPanel() {
  const { 
    layers, 
    selectedLayerId, 
    selectLayer, 
    updateLayer, 
    removeLayer, 
    duplicateLayer,
    addLayer 
  } = useCanvasStore();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [showAddMenu, setShowAddMenu] = useState(false);
  
  const handleToggleVisibility = (layerId: string, visible: boolean) => {
    updateLayer(layerId, { visible: !visible });
  };
  
  const handleToggleLock = (layerId: string, locked: boolean) => {
    updateLayer(layerId, { locked: !locked });
  };
  
  const handleAddShape = (type: 'circle' | 'rectangle') => {
    const newLayer = createShapeLayer(type);
    addLayer(newLayer);
    setShowAddMenu(false);
  };
  
  const handleAddText = () => {
    const newLayer = createTextLayer('双击编辑文字');
    addLayer(newLayer);
    setShowAddMenu(false);
  };
  
  if (isCollapsed) {
    return (
      <div className="floating-panel p-2">
        <button
          onClick={() => setIsCollapsed(false)}
          className="text-gray-600 hover:text-gray-800"
        >
          图层
        </button>
      </div>
    );
  }
  
  return (
    <div className="bg-white/95 backdrop-blur-sm rounded-xl shadow-lg border border-gray-200 p-3 w-64">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium text-gray-800">图层</h3>
        <div className="flex items-center space-x-1">
          <div className="relative">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAddMenu(!showAddMenu)}
              className="p-1 flex items-center space-x-1"
            >
              <PlusIcon className="w-4 h-4" />
              <ChevronDownIcon className="w-3 h-3" />
            </Button>
            
            {showAddMenu && (
              <div className="absolute right-0 top-full mt-1 w-32 bg-white rounded-lg shadow-lg border py-1 z-50">
                <button
                  onClick={() => handleAddShape('rectangle')}
                  className="w-full text-left px-3 py-2 text-xs hover:bg-gray-50"
                >
                  🔲 矩形
                </button>
                <button
                  onClick={() => handleAddShape('circle')}
                  className="w-full text-left px-3 py-2 text-xs hover:bg-gray-50"
                >
                  ⭕ 圆形
                </button>
                <button
                  onClick={handleAddText}
                  className="w-full text-left px-3 py-2 text-xs hover:bg-gray-50"
                >
                  📝 文字
                </button>
              </div>
            )}
          </div>
          
          <button
            onClick={() => setIsCollapsed(true)}
            className="text-gray-400 hover:text-gray-600 p-1"
          >
            ×
          </button>
        </div>
      </div>
      
      <div className="space-y-2 max-h-64 overflow-y-auto custom-scrollbar">
        {layers.length === 0 ? (
          <div className="text-center py-6 text-gray-500 text-sm">
            <Square3Stack3DIcon className="w-6 h-6 mx-auto mb-2 opacity-50" />
            暂无图层
          </div>
        ) : (
          layers.map((layer) => (
            <LayerItem
              key={layer.id}
              layer={layer}
              isSelected={selectedLayerId === layer.id}
              onSelect={() => selectLayer(layer.id)}
              onToggleVisibility={() => handleToggleVisibility(layer.id, layer.visible)}
              onToggleLock={() => handleToggleLock(layer.id, layer.locked)}
              onDelete={() => removeLayer(layer.id)}
              onDuplicate={() => duplicateLayer(layer.id)}
            />
          ))
        )}
      </div>
    </div>
  );
}

interface LayerItemProps {
  layer: Layer;
  isSelected: boolean;
  onSelect: () => void;
  onToggleVisibility: () => void;
  onToggleLock: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
}

function LayerItem({
  layer,
  isSelected,
  onSelect,
  onToggleVisibility,
  onToggleLock,
  onDelete,
  onDuplicate,
}: LayerItemProps) {
  const [isHovered, setIsHovered] = useState(false);
  
  return (
    <div
      className={`
        flex items-center p-2 rounded-lg cursor-pointer transition-colors
        ${isSelected ? 'bg-blue-50 border border-blue-200' : 'hover:bg-gray-50'}
      `}
      onClick={onSelect}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 图层类型图标 */}
      <div className="w-6 h-6 bg-gray-200 rounded flex items-center justify-center mr-2">
        <span className="text-xs text-gray-600">
          {layer.type === 'image' ? '📷' : 
           layer.type === 'text' ? '📝' : 
           layer.type === 'shape' ? '🔷' : 
           layer.type === 'brush' ? '🖌️' : 
           layer.type === 'background' ? '🖼️' : '📄'}
        </span>
      </div>
      
      {/* 图层名称 */}
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-gray-800 truncate">
          {layer.name}
        </div>
        <div className="text-xs text-gray-500">
          {Math.round(layer.opacity * 100)}% · {layer.blendMode}
        </div>
      </div>
      
      {/* 操作按钮 */}
      <div className={`flex items-center space-x-1 ${isHovered ? 'opacity-100' : 'opacity-0'} transition-opacity`}>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleVisibility();
          }}
          className="p-1 hover:bg-gray-200 rounded"
        >
          {layer.visible ? (
            <EyeIcon className="w-3 h-3" />
          ) : (
            <EyeSlashIcon className="w-3 h-3 text-gray-400" />
          )}
        </button>
        
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleLock();
          }}
          className="p-1 hover:bg-gray-200 rounded"
        >
          {layer.locked ? (
            <LockClosedIcon className="w-3 h-3 text-red-500" />
          ) : (
            <LockOpenIcon className="w-3 h-3" />
          )}
        </button>
        
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDuplicate();
          }}
          className="p-1 hover:bg-gray-200 rounded"
        >
          <DocumentDuplicateIcon className="w-3 h-3" />
        </button>
        
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="p-1 hover:bg-red-200 rounded text-red-600"
        >
          <TrashIcon className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}
