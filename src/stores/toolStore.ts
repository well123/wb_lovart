import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

interface BrushSettings {
  size: number;
  color: string;
  opacity: number;
}

interface EraserSettings {
  size: number;
  opacity: number;
}

interface ToolStore {
  brushSettings: BrushSettings;
  eraserSettings: EraserSettings;
  
  setBrushSettings: (settings: Partial<BrushSettings>) => void;
  setEraserSettings: (settings: Partial<EraserSettings>) => void;
}

const initialBrushSettings: BrushSettings = {
  size: 5,
  color: '#000000',
  opacity: 1,
};

const initialEraserSettings: EraserSettings = {
  size: 20,
  opacity: 1,
};

export const useToolStore = create<ToolStore>()(
  devtools(
    (set, get) => ({
      brushSettings: initialBrushSettings,
      eraserSettings: initialEraserSettings,
      
      setBrushSettings: (settings) => {
        set(state => ({
          brushSettings: { ...state.brushSettings, ...settings }
        }));
      },
      
      setEraserSettings: (settings) => {
        set(state => ({
          eraserSettings: { ...state.eraserSettings, ...settings }
        }));
      },
    }),
    { name: 'tool-store' }
  )
);



