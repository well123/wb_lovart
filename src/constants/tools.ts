/**
 * 工具相关常量
 */

// 工具类型
export const TOOL_TYPES = {
  SELECT: 'select',
  MOVE: 'move',
  BRUSH: 'brush',
  TEXT: 'text',
  CROP: 'crop',
  EYEDROPPER: 'eyedropper',
} as const;

// 工具配置
export const TOOL_CONFIG = {
  BRUSH: {
    MIN_SIZE: 1,
    MAX_SIZE: 50,
    DEFAULT_SIZE: 5,
    MIN_OPACITY: 0.1,
    MAX_OPACITY: 1,
    DEFAULT_OPACITY: 1,
  },
  TEXT: {
    MIN_SIZE: 8,
    MAX_SIZE: 72,
    DEFAULT_SIZE: 16,
    MIN_OPACITY: 0.1,
    MAX_OPACITY: 1,
    DEFAULT_OPACITY: 1,
  },
  CROP: {
    MIN_SIZE: 10,
    MAX_SIZE: 1000,
    DEFAULT_SIZE: 100,
  },
} as const;

// 快捷键
export const SHORTCUTS = {
  SELECT: 'V',
  MOVE: 'H',
  BRUSH: 'B',
  TEXT: 'T',
  CROP: 'C',
  EYEDROPPER: 'I',
  DELETE: 'Delete',
  UNDO: 'Ctrl+Z',
  REDO: 'Ctrl+Y',
  SAVE: 'Ctrl+S',
  OPEN: 'Ctrl+O',
} as const;

// 工具图标
export const TOOL_ICONS = {
  [TOOL_TYPES.SELECT]: 'cursor-arrow-rays',
  [TOOL_TYPES.MOVE]: 'hand-raised',
  [TOOL_TYPES.BRUSH]: 'paint-brush',
  [TOOL_TYPES.TEXT]: 'text-cursor',
  [TOOL_TYPES.CROP]: 'scissors',
  [TOOL_TYPES.EYEDROPPER]: 'eye-dropper',
} as const;

// 工具名称
export const TOOL_NAMES = {
  [TOOL_TYPES.SELECT]: '选择',
  [TOOL_TYPES.MOVE]: '移动',
  [TOOL_TYPES.BRUSH]: '画笔',
  [TOOL_TYPES.TEXT]: '文字',
  [TOOL_TYPES.CROP]: '裁剪',
  [TOOL_TYPES.EYEDROPPER]: '吸管',
} as const;
