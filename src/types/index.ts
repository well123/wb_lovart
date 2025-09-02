// 基础类型定义
// API相关类型
export * from './api';
export interface Point {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Rect extends Point, Size {}

// 图像相关类型
export interface ImageData {
  id: string;
  src: string;
  name: string;
  width: number;
  height: number;
  x: number;
  y: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
  opacity: number;
  visible: boolean;
  locked: boolean;
}

// 图像调整属性
export interface ImageAdjustments {
  hue: number;        // 色调 (-100 to 100)
  saturation: number; // 饱和度 (-100 to 100)
  brightness: number; // 亮度 (-100 to 100)
  contrast: number;   // 对比度 (-100 to 100)
  exposure: number;   // 曝光 (-200 to 200)
  temperature: number; // 色温 (-100 to 100)
  shadows: number;    // 阴影 (-100 to 100)
  highlights: number; // 高光 (-100 to 100)
}

// 图层类型
export interface Layer {
  id: string;
  type: 'image' | 'text' | 'shape' | 'background' | 'brush';
  name: string;
  visible: boolean;
  locked: boolean;
  opacity: number;
  blendMode: BlendMode;
  data: any; // 具体数据根据类型而定
  adjustments?: ImageAdjustments; // 图像调整属性
}

export type BlendMode = 
  | 'normal' 
  | 'multiply' 
  | 'screen' 
  | 'overlay' 
  | 'soft-light' 
  | 'hard-light' 
  | 'color-dodge' 
  | 'color-burn';

// 工具类型
export type Tool = 
  | 'select' 
  | 'move' 
  | 'crop' 
  | 'brush' 
  | 'text' 
  | 'shape' 
  | 'eyedropper'
  | 'zoom';

// AI相关类型
export interface AIGenerateRequest {
  prompt: string;
  style?: string;
  width?: number;
  height?: number;
  steps?: number;
  guidance?: number;
}

export interface AIGenerateResponse {
  success: boolean;
  imageUrl?: string;
  error?: string;
}

export interface ChatMessage {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  imageUrl?: string;
}

// 画布状态
export interface CanvasState {
  zoom: number;
  pan: Point;
  selectedTool: Tool;
  selectedLayerId: string | null;
  layers: Layer[];
  history: HistoryEntry[];
  historyIndex: number;
  canvasSize: Size;
  isTextEditing: boolean;
}

export interface HistoryEntry {
  id: string;
  action: string;
  timestamp: Date;
  state: any;
}

// 滤镜和效果
export interface Filter {
  id: string;
  name: string;
  type: 'color' | 'blur' | 'distort' | 'artistic';
  params: Record<string, number>;
}

// 颜色相关
export interface Color {
  r: number;
  g: number;
  b: number;
  a?: number;
}

export interface ColorAdjustment {
  brightness: number;
  contrast: number;
  saturation: number;
  hue: number;
  gamma: number;
}

// UI相关
export interface PanelConfig {
  id: string;
  title: string;
  position: 'left' | 'right' | 'top' | 'bottom' | 'floating';
  size: Size;
  visible: boolean;
  resizable: boolean;
  collapsible: boolean;
}
