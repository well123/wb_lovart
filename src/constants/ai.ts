/**
 * AI相关常量
 */

// AI功能类型
export const AI_FEATURES = {
  GENERATE: 'generate',
  REMOVE_BACKGROUND: 'remove-background',
  ENHANCE: 'enhance',
  CROP: 'crop',
  EXPAND: 'expand',
  TRANSLATE: 'translate',
  STYLE_TRANSFER: 'style-transfer',
  COLORIZE: 'colorize',
} as const;

// AI功能配置
export const AI_CONFIG = {
  GENERATE: {
    MAX_PROMPT_LENGTH: 1000,
    DEFAULT_SIZE: '1024x1024',
    AVAILABLE_SIZES: ['256x256', '512x512', '1024x1024', '1792x1024', '1024x1792'],
    MAX_IMAGES: 4,
  },
  REMOVE_BACKGROUND: {
    SUPPORTED_FORMATS: ['jpg', 'jpeg', 'png', 'webp'],
    MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  },
  ENHANCE: {
    SUPPORTED_FORMATS: ['jpg', 'jpeg', 'png', 'webp'],
    MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  },
  CROP: {
    SUPPORTED_FORMATS: ['jpg', 'jpeg', 'png', 'webp'],
    MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  },
  EXPAND: {
    SUPPORTED_FORMATS: ['jpg', 'jpeg', 'png', 'webp'],
    MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  },
  TRANSLATE: {
    SUPPORTED_FORMATS: ['jpg', 'jpeg', 'png', 'webp'],
    MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  },
} as const;

// AI功能名称
export const AI_NAMES = {
  [AI_FEATURES.GENERATE]: 'AI生成',
  [AI_FEATURES.REMOVE_BACKGROUND]: '去白底',
  [AI_FEATURES.ENHANCE]: '图像增强',
  [AI_FEATURES.CROP]: '智能裁剪',
  [AI_FEATURES.EXPAND]: '图像扩展',
  [AI_FEATURES.TRANSLATE]: '文字翻译',
  [AI_FEATURES.STYLE_TRANSFER]: '风格转换',
  [AI_FEATURES.COLORIZE]: '智能上色',
} as const;

// AI功能图标
export const AI_ICONS = {
  [AI_FEATURES.GENERATE]: 'sparkles',
  [AI_FEATURES.REMOVE_BACKGROUND]: 'eraser',
  [AI_FEATURES.ENHANCE]: 'arrow-trending-up',
  [AI_FEATURES.CROP]: 'scissors',
  [AI_FEATURES.EXPAND]: 'arrows-pointing-out',
  [AI_FEATURES.TRANSLATE]: 'language',
  [AI_FEATURES.STYLE_TRANSFER]: 'paint-brush',
  [AI_FEATURES.COLORIZE]: 'palette',
} as const;

// AI功能描述
export const AI_DESCRIPTIONS = {
  [AI_FEATURES.GENERATE]: '通过文字描述生成图像',
  [AI_FEATURES.REMOVE_BACKGROUND]: '自动移除图像背景',
  [AI_FEATURES.ENHANCE]: '提升图像质量和清晰度',
  [AI_FEATURES.CROP]: '智能识别并裁剪图像',
  [AI_FEATURES.EXPAND]: '扩展图像边界和内容',
  [AI_FEATURES.TRANSLATE]: '翻译图像中的文字',
  [AI_FEATURES.STYLE_TRANSFER]: '将图像转换为不同风格',
  [AI_FEATURES.COLORIZE]: '为黑白图像智能上色',
} as const;

// 场景模板
export const SCENE_TEMPLATES = {
  PRODUCT_PHOTO: {
    name: '产品摄影',
    description: '优化产品图片，去除背景，增强细节',
    steps: [
      AI_FEATURES.REMOVE_BACKGROUND,
      AI_FEATURES.ENHANCE,
    ],
  },
  PORTRAIT: {
    name: '人像美化',
    description: '美化人像，增强肤色，优化背景',
    steps: [
      AI_FEATURES.ENHANCE,
      AI_FEATURES.REMOVE_BACKGROUND,
    ],
  },
  LANDSCAPE: {
    name: '风景增强',
    description: '增强风景照片的色彩和细节',
    steps: [
      AI_FEATURES.ENHANCE,
      AI_FEATURES.EXPAND,
    ],
  },
  DOCUMENT: {
    name: '文档处理',
    description: '优化文档图片，翻译文字',
    steps: [
      AI_FEATURES.ENHANCE,
      AI_FEATURES.TRANSLATE,
    ],
  },
} as const;

// API端点
export const AI_API_ENDPOINTS = {
  GENERATE: '/api/ai/generate',
  REMOVE_BACKGROUND: '/api/ai/remove-background',
  ENHANCE: '/api/ai/enhance',
  CROP: '/api/ai/crop',
  EXPAND: '/api/ai/expand',
  TRANSLATE: '/api/ai/translate',
} as const;
