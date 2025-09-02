import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { CanvasState, Layer, Tool, Point, Size, HistoryEntry, ImageAdjustments } from '@/types';

interface CanvasStore extends CanvasState {
  // 画布操作
  setZoom: (zoom: number) => void;
  setPan: (pan: Point) => void;
  setCanvasSize: (size: Size) => void;
  
  // 工具选择
  setSelectedTool: (tool: Tool) => void;
  setSelectedToolAndClearSelection: (tool: Tool) => void;
  
  // 图层管理
  addLayer: (layer: Layer) => void;
  removeLayer: (layerId: string) => void;
  updateLayer: (layerId: string, updates: Partial<Layer>) => void;
  selectLayer: (layerId: string | null) => void;
  reorderLayers: (fromIndex: number, toIndex: number) => void;
  duplicateLayer: (layerId: string) => void;
  
  // 编辑状态
  isTextEditing: boolean;
  setTextEditing: (isEditing: boolean) => void;
  
  // 历史记录
  addHistoryEntry: (action: string, state: any) => void;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  
  // 重置
  reset: () => void;
}

const initialState: CanvasState = {
  zoom: 1,
  pan: { x: 0, y: 0 },
  selectedTool: 'select',
  selectedLayerId: null,
  layers: [],
  history: [{
    id: 'initial',
    action: 'initial',
    timestamp: new Date(),
    state: {
      layers: [],
      selectedLayerId: null,
      zoom: 1,
      pan: { x: 0, y: 0 },
    }
  }],
  historyIndex: 0,
  canvasSize: { width: 10000, height: 10000 }, // 无限画布概念
  isTextEditing: false,
};

export const useCanvasStore = create<CanvasStore>()(
  devtools(
    (set, get) => ({
      ...initialState,
      
      setZoom: (zoom) => set({ zoom }),
      setPan: (pan) => set({ pan }),
      setCanvasSize: (canvasSize) => set({ canvasSize }),
      
      setSelectedTool: (selectedTool) => set({ selectedTool }),
      setSelectedToolAndClearSelection: (selectedTool) => set({ selectedTool, selectedLayerId: null }),
      
      addLayer: (layer) => {
        const state = get();
        // 在执行操作前保存当前状态
        get().addHistoryEntry('beforeAddLayer', state);
        
        // 为图像图层添加默认的调整属性
        const layerWithAdjustments = layer.type === 'image' ? {
          ...layer,
          adjustments: {
            hue: 0,
            saturation: 0,
            brightness: 0,
            contrast: 0,
            exposure: 0,
            temperature: 0,
            shadows: 0,
            highlights: 0
          }
        } : layer;
        
        const newLayers = [...state.layers, layerWithAdjustments];
        set({ layers: newLayers }); // 不自动选中新添加的图层
      },
      
      removeLayer: (layerId) => {
        const state = get();
        // 在执行操作前保存当前状态
        get().addHistoryEntry('beforeRemoveLayer', state);
        const newLayers = state.layers.filter(l => l.id !== layerId);
        const newSelectedId = state.selectedLayerId === layerId ? null : state.selectedLayerId;
        set({ layers: newLayers, selectedLayerId: newSelectedId });
      },
      
      updateLayer: (layerId, updates) => {
        const state = get();
        const currentLayer = state.layers.find(layer => layer.id === layerId);
        if (!currentLayer) return;
        
        // 检查是否真的有变化，避免不必要的更新
        const hasChanges = Object.keys(updates).some(key => {
          if (key === 'data') {
            return JSON.stringify(currentLayer.data) !== JSON.stringify(updates.data);
          }
          return currentLayer[key as keyof typeof currentLayer] !== updates[key as keyof typeof updates];
        });
        
        if (!hasChanges) return;
        
        const newLayers = state.layers.map(layer =>
          layer.id === layerId ? { ...layer, ...updates } : layer
        );
        set({ layers: newLayers });
        
        // 减少历史记录的频率，避免拖拽时产生过多历史
        if (updates.data && (updates.data.x !== undefined || updates.data.y !== undefined)) {
          // 拖拽操作，延迟添加历史记录
          if (!(window as any).dragHistoryStarted) {
            get().addHistoryEntry('beforeUpdateLayer', state);
            (window as any).dragHistoryStarted = true;
          }
          clearTimeout((window as any).dragHistoryTimeout);
          (window as any).dragHistoryTimeout = setTimeout(() => {
            (window as any).dragHistoryStarted = false;
          }, 500);
        } else {
          // 重要更新，立即保存历史记录
          get().addHistoryEntry('beforeUpdateLayer', state);
        }
      },
      
      selectLayer: (selectedLayerId) => set({ selectedLayerId }),
      
      reorderLayers: (fromIndex, toIndex) => {
        const state = get();
        // 在执行操作前保存当前状态
        get().addHistoryEntry('beforeReorderLayers', state);
        const newLayers = [...state.layers];
        const [movedLayer] = newLayers.splice(fromIndex, 1);
        newLayers.splice(toIndex, 0, movedLayer);
        set({ layers: newLayers });
      },
      
      duplicateLayer: (layerId) => {
        const state = get();
        const layer = state.layers.find(l => l.id === layerId);
        if (layer) {
          const newLayer = {
            ...layer,
            id: `${layer.id}_copy_${Date.now()}`,
            name: `${layer.name} 副本`,
          };
          get().addLayer(newLayer);
        }
      },
      
      addHistoryEntry: (action, state) => {
        const currentState = get();
        // 保存当前完整状态，而不只是操作相关的部分状态
        const fullState = {
          layers: currentState.layers,
          selectedLayerId: currentState.selectedLayerId,
          zoom: currentState.zoom,
          pan: currentState.pan,
        };
        
        const entry: HistoryEntry = {
          id: `${Date.now()}_${action}`,
          action,
          timestamp: new Date(),
          state: fullState,
        };
        
        const newHistory = currentState.history.slice(0, currentState.historyIndex + 1);
        newHistory.push(entry);
        
        // 限制历史记录数量
        if (newHistory.length > 50) {
          newHistory.shift();
        }
        
        set({
          history: newHistory,
          historyIndex: newHistory.length - 1,
        });
      },
      
      undo: () => {
        const state = get();
        if (state.historyIndex > 0) {
          const newIndex = state.historyIndex - 1;
          const targetEntry = state.history[newIndex];
          
          if (targetEntry && targetEntry.state) {
            // 恢复到目标状态
            set({
              historyIndex: newIndex,
              layers: targetEntry.state.layers || [],
              selectedLayerId: targetEntry.state.selectedLayerId || null,
              zoom: targetEntry.state.zoom || 1,
              pan: targetEntry.state.pan || { x: 0, y: 0 },
            });
          }
        }
      },
      
      redo: () => {
        const state = get();
        if (state.historyIndex < state.history.length - 1) {
          const newIndex = state.historyIndex + 1;
          const targetEntry = state.history[newIndex];
          
          if (targetEntry && targetEntry.state) {
            // 恢复到目标状态
            set({
              historyIndex: newIndex,
              layers: targetEntry.state.layers || [],
              selectedLayerId: targetEntry.state.selectedLayerId || null,
              zoom: targetEntry.state.zoom || 1,
              pan: targetEntry.state.pan || { x: 0, y: 0 },
            });
          }
        }
      },
      
      canUndo: () => get().historyIndex > 0,
      canRedo: () => get().historyIndex < get().history.length - 1,
      
      setTextEditing: (isEditing) => set({ isTextEditing: isEditing }),
      
      reset: () => set(initialState),
    }),
    { name: 'canvas-store' }
  )
);
