import { apiClient } from '@/utils/apiClient';
import {
  AIGenerateRequest,
  AIGenerateResponse,
  AIEnhanceRequest,
  AIEnhanceResponse,
  AIRemoveBackgroundRequest,
  AIRemoveBackgroundResponse,
  RequestConfig
} from '@/types/api';

/**
 * AI相关API服务类
 * 封装所有AI功能的API调用
 */
export class AIService {
  
  /**
   * AI图片生成
   */
  static async generateImage(
    request: AIGenerateRequest,
    config?: RequestConfig
  ): Promise<AIGenerateResponse> {
    try {
      const response = await apiClient.post<AIGenerateResponse>(
        '/api/ai/generate',
        request,
        {
          timeout: 60000, // AI生成可能需要更长时间
          showLoading: true,
          ...config,
        }
      );

      return response;
    } catch (error) {
      console.error('AI图片生成失败:', error);
      throw error;
    }
  }

  /**
   * 图片增强
   */
  static async enhanceImage(
    request: AIEnhanceRequest,
    config?: RequestConfig
  ): Promise<AIEnhanceResponse> {
    try {
      const response = await apiClient.post<AIEnhanceResponse>(
        '/api/ai/enhance',
        request,
        {
          timeout: 45000,
          showLoading: true,
          ...config,
        }
      );

      return response;
    } catch (error) {
      console.error('图片增强失败:', error);
      throw error;
    }
  }

  /**
   * 移除背景
   */
  static async removeBackground(
    request: AIRemoveBackgroundRequest,
    config?: RequestConfig
  ): Promise<AIRemoveBackgroundResponse> {
    try {
      const response = await apiClient.post<AIRemoveBackgroundResponse>(
        '/api/ai/remove-background',
        request,
        {
          timeout: 30000,
          showLoading: true,
          ...config,
        }
      );

      return response;
    } catch (error) {
      console.error('背景移除失败:', error);
      throw error;
    }
  }

  /**
   * 智能裁剪
   */
  static async smartCrop(
    imageUrl: string,
    options: {
      width: number;
      height: number;
      focusPoint?: { x: number; y: number };
      preserveFaces?: boolean;
    },
    config?: RequestConfig
  ) {
    try {
      const response = await apiClient.post(
        '/api/ai/crop',
        {
          imageUrl,
          ...options,
        },
        {
          timeout: 30000,
          showLoading: true,
          ...config,
        }
      );

      return response;
    } catch (error) {
      console.error('智能裁剪失败:', error);
      throw error;
    }
  }

  /**
   * 图片扩展
   */
  static async expandImage(
    imageUrl: string,
    options: {
      direction: 'up' | 'down' | 'left' | 'right' | 'all';
      amount: number;
      fillMethod?: 'ai' | 'edge' | 'color';
      fillColor?: string;
    },
    config?: RequestConfig
  ) {
    try {
      const response = await apiClient.post(
        '/api/ai/expand',
        {
          imageUrl,
          ...options,
        },
        {
          timeout: 45000,
          showLoading: true,
          ...config,
        }
      );

      return response;
    } catch (error) {
      console.error('图片扩展失败:', error);
      throw error;
    }
  }

  /**
   * 文字翻译（OCR + 翻译）
   */
  static async translateText(
    imageUrl: string,
    options: {
      fromLang?: string;
      toLang: string;
      preserveLayout?: boolean;
    },
    config?: RequestConfig
  ) {
    try {
      const response = await apiClient.post(
        '/api/ai/translate',
        {
          imageUrl,
          ...options,
        },
        {
          timeout: 30000,
          showLoading: true,
          ...config,
        }
      );

      return response;
    } catch (error) {
      console.error('文字翻译失败:', error);
      throw error;
    }
  }

  /**
   * 批量处理
   */
  static async batchProcess(
    images: string[],
    operation: 'enhance' | 'remove-bg' | 'upscale',
    options?: Record<string, any>,
    config?: RequestConfig
  ) {
    try {
      const response = await apiClient.post(
        '/api/ai/batch',
        {
          images,
          operation,
          options,
        },
        {
          timeout: 120000, // 批量处理需要更长时间
          showLoading: true,
          ...config,
        }
      );

      return response;
    } catch (error) {
      console.error('批量处理失败:', error);
      throw error;
    }
  }

  /**
   * 获取处理状态（用于长时间任务）
   */
  static async getTaskStatus(taskId: string, config?: RequestConfig) {
    try {
      const response = await apiClient.get(
        `/api/ai/task/${taskId}`,
        undefined,
        {
          showLoading: false,
          showError: false,
          ...config,
        }
      );

      return response;
    } catch (error) {
      console.error('获取任务状态失败:', error);
      throw error;
    }
  }

  /**
   * 取消处理任务
   */
  static async cancelTask(taskId: string, config?: RequestConfig) {
    try {
      const response = await apiClient.delete(
        `/api/ai/task/${taskId}`,
        undefined,
        {
          showLoading: false,
          ...config,
        }
      );

      return response;
    } catch (error) {
      console.error('取消任务失败:', error);
      throw error;
    }
  }
}

// 导出便捷方法
export const {
  generateImage,
  enhanceImage,
  removeBackground,
  smartCrop,
  expandImage,
  translateText,
  batchProcess,
  getTaskStatus,
  cancelTask,
} = AIService;
