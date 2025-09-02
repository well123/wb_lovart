// API相关类型定义

// 通用API响应类型
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// 分页响应类型
export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// 请求配置类型
export interface RequestConfig {
  timeout?: number;
  retries?: number;
  retryDelay?: number;
  showLoading?: boolean;
  showError?: boolean;
}

// AI相关API类型
export interface AIGenerateRequest {
  prompt: string;
  width?: number;
  height?: number;
  model?: string;
  style?: string;
}

export interface AIGenerateResponse extends ApiResponse {
  imageUrl?: string;
  taskId?: string;
}

export interface AIEnhanceRequest {
  imageUrl: string;
  type: 'upscale' | 'denoise' | 'colorize' | 'sharpen' | 'restore';
  options?: Record<string, any>;
}

export interface AIEnhanceResponse extends ApiResponse {
  imageUrl?: string;
  originalUrl?: string;
}

export interface AIRemoveBackgroundRequest {
  imageUrl: string;
  options?: {
    format?: 'png' | 'jpg';
    quality?: number;
  };
}

export interface AIRemoveBackgroundResponse extends ApiResponse {
  imageUrl?: string;
  maskUrl?: string;
}

// 上传相关类型
export interface UploadResponse extends ApiResponse {
  url?: string;
  filename?: string;
  size?: number;
  mimetype?: string;
}

// 错误类型
export interface ApiError {
  code: string;
  message: string;
  details?: any;
  statusCode?: number;
}

// HTTP方法类型
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

// API端点映射
export interface ApiEndpoints {
  // AI相关
  AI_GENERATE: '/api/ai/generate';
  AI_ENHANCE: '/api/ai/enhance';
  AI_REMOVE_BACKGROUND: '/api/ai/remove-background';
  AI_CROP: '/api/ai/crop';
  AI_EXPAND: '/api/ai/expand';
  AI_TRANSLATE: '/api/ai/translate';
  
  // 文件上传
  UPLOAD_IMAGE: '/api/upload/image';
  UPLOAD_FILE: '/api/upload/file';
  
  // 用户相关（预留）
  USER_PROFILE: '/api/user/profile';
  USER_SETTINGS: '/api/user/settings';
}
