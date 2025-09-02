import { useEffect, useRef } from 'react';
import { useCanvasStore } from '@/stores/canvasStore';
import { useAIStore } from '@/stores/aiStore';
import { Tool } from '@/types';

export function useKeyboardShortcuts() {
  const { 
    setSelectedTool, 
    setSelectedToolAndClearSelection,
    undo, 
    redo, 
    canUndo, 
    canRedo,
    selectedLayerId,
    removeLayer,
    duplicateLayer,
    setZoom,
    zoom,
    selectedTool
  } = useCanvasStore();
  
  const { togglePanel } = useAIStore();
  
  // 使用 useRef 来保持状态，避免 useEffect 重新运行时重置
  const spaceStateRef = useRef<{
    previousTool: Tool | null;
    isSpacePressed: boolean;
  }>({
    previousTool: null,
    isSpacePressed: false
  });

  // 暴露空格键状态给其他组件使用
  if (typeof window !== 'undefined') {
    (window as any).isSpacePressed = spaceStateRef.current.isSpacePressed;
  }
  
  useEffect(() => {
    const spaceState = spaceStateRef.current;
    
    const handleKeyDown = (e: KeyboardEvent) => {
      // 如果在输入框中，不处理快捷键
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
        return;
      }
      
      // Ctrl/Cmd + 组合键
      if (e.ctrlKey || e.metaKey) {
        switch (e.key.toLowerCase()) {
          case 'z':
            e.preventDefault();
            if (e.shiftKey) {
              if (canRedo()) redo();
            } else {
              if (canUndo()) undo();
            }
            break;
          case 'y':
            e.preventDefault();
            if (canRedo()) redo();
            break;
          case 'd':
            e.preventDefault();
            if (selectedLayerId) {
              duplicateLayer(selectedLayerId);
            }
            break;
          case '=':
          case '+':
            e.preventDefault();
            setZoom(Math.min(5, zoom * 1.2));
            break;
          case '-':
            e.preventDefault();
            setZoom(Math.max(0.1, zoom * 0.8));
            break;
          case '0':
            e.preventDefault();
            setZoom(1);
            break;
        }
        return;
      }
      
      // 空格键临时拖动
      if (e.code === 'Space' && !spaceState.isSpacePressed) {
        e.preventDefault();
        spaceState.isSpacePressed = true;
        spaceState.previousTool = selectedTool;
        if (typeof window !== 'undefined') {
          (window as any).isSpacePressed = true;
        }
        setSelectedTool('move' as Tool);
        return;
      }
      
      // 单键快捷键
      switch (e.key.toLowerCase()) {
        case 'v':
          setSelectedTool('select' as Tool);
          break;
        case 'h':
          setSelectedToolAndClearSelection('move' as Tool);
          break;
        case 'c':
          setSelectedTool('crop' as Tool);
          break;
        case 'b':
          setSelectedTool('brush' as Tool);
          break;
        case 'e':
          setSelectedTool('eraser' as Tool);
          break;
        case 't':
          setSelectedTool('text' as Tool);
          break;
        case 'u':
          setSelectedTool('shape' as Tool);
          break;
        case 'i':
          setSelectedTool('eyedropper' as Tool);
          break;
        case 'z':
          setSelectedTool('zoom' as Tool);
          break;
        case 'delete':
        case 'backspace':
          if (selectedLayerId) {
            removeLayer(selectedLayerId);
          }
          break;
        case 'a':
          if (e.altKey) {
            e.preventDefault();
            togglePanel();
          }
          break;
        case 'escape':
          // 取消当前操作或关闭面板
          break;
      }
    };
    
    const handleKeyUp = (e: KeyboardEvent) => {
      // 空格键释放，恢复之前的工具
      if (e.code === 'Space' && spaceState.isSpacePressed) {
        e.preventDefault();
        spaceState.isSpacePressed = false;
        if (typeof window !== 'undefined') {
          (window as any).isSpacePressed = false;
        }
        if (spaceState.previousTool) {
          setSelectedTool(spaceState.previousTool);
          spaceState.previousTool = null;
        }
      }
    };
    
    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', handleKeyDown);
      window.addEventListener('keyup', handleKeyUp);
      
      return () => {
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('keyup', handleKeyUp);
      };
    }
  }, [
    setSelectedTool, 
    undo, 
    redo, 
    canUndo, 
    canRedo,
    selectedLayerId,
    removeLayer,
    duplicateLayer,
    togglePanel,
    setZoom,
    zoom,
    selectedTool
  ]);
}



