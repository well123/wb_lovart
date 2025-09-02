import { apiClient } from '@/utils/apiClient';
import { UploadResponse, RequestConfig } from '@/types/api';

/**
 * 文件上传相关服务
 */
export class UploadService {
  
  /**
   * 上传图片文件
   */
  static async uploadImage(
    file: File,
    onProgress?: (progress: number) => void,
    config?: RequestConfig
  ): Promise<UploadResponse> {
    // 验证文件类型
    if (!this.isValidImageFile(file)) {
      throw new Error('请选择有效的图片文件 (JPG, PNG, GIF, WebP)');
    }

    // 验证文件大小 (默认最大10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      throw new Error('文件大小不能超过10MB');
    }

    try {
      const response = await apiClient.upload<UploadResponse>(
        '/api/upload/image',
        file,
        onProgress,
        {
          timeout: 60000, // 上传可能需要较长时间
          showLoading: true,
          ...config,
        }
      );

      return response;
    } catch (error) {
      console.error('图片上传失败:', error);
      throw error;
    }
  }

  /**
   * 上传通用文件
   */
  static async uploadFile(
    file: File,
    onProgress?: (progress: number) => void,
    config?: RequestConfig
  ): Promise<UploadResponse> {
    try {
      const response = await apiClient.upload<UploadResponse>(
        '/api/upload/file',
        file,
        onProgress,
        {
          timeout: 60000,
          showLoading: true,
          ...config,
        }
      );

      return response;
    } catch (error) {
      console.error('文件上传失败:', error);
      throw error;
    }
  }

  /**
   * 批量上传图片
   */
  static async uploadImages(
    files: File[],
    onProgress?: (fileIndex: number, progress: number) => void,
    config?: RequestConfig
  ): Promise<UploadResponse[]> {
    const results: UploadResponse[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      
      try {
        const result = await this.uploadImage(
          file,
          (progress) => onProgress?.(i, progress),
          { ...config, showLoading: false } // 批量上传时不显示单个加载
        );
        
        results.push(result);
      } catch (error) {
        console.error(`第 ${i + 1} 个文件上传失败:`, error);
        // 继续上传其他文件，将错误信息添加到结果中
        results.push({
          success: false,
          error: error instanceof Error ? error.message : '上传失败',
        });
      }
    }

    return results;
  }

  /**
   * 通过URL上传图片
   */
  static async uploadImageFromUrl(
    url: string,
    config?: RequestConfig
  ): Promise<UploadResponse> {
    try {
      const response = await apiClient.post<UploadResponse>(
        '/api/upload/from-url',
        { url },
        {
          timeout: 30000,
          showLoading: true,
          ...config,
        }
      );

      return response;
    } catch (error) {
      console.error('URL图片上传失败:', error);
      throw error;
    }
  }

  /**
   * 删除已上传的文件
   */
  static async deleteFile(
    filename: string,
    config?: RequestConfig
  ): Promise<void> {
    try {
      await apiClient.delete(
        `/api/upload/${encodeURIComponent(filename)}`,
        undefined,
        {
          showLoading: false,
          ...config,
        }
      );
    } catch (error) {
      console.error('文件删除失败:', error);
      throw error;
    }
  }

  /**
   * 获取文件信息
   */
  static async getFileInfo(
    filename: string,
    config?: RequestConfig
  ) {
    try {
      const response = await apiClient.get(
        `/api/upload/info/${encodeURIComponent(filename)}`,
        undefined,
        {
          showLoading: false,
          ...config,
        }
      );

      return response;
    } catch (error) {
      console.error('获取文件信息失败:', error);
      throw error;
    }
  }

  /**
   * 压缩图片
   */
  static async compressImage(
    file: File,
    options: {
      quality?: number; // 0-1
      maxWidth?: number;
      maxHeight?: number;
      format?: 'jpeg' | 'png' | 'webp';
    } = {}
  ): Promise<File> {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      img.onload = () => {
        const { maxWidth = 1920, maxHeight = 1080, quality = 0.8, format = 'jpeg' } = options;
        
        // 计算压缩后的尺寸
        let { width, height } = img;
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width *= ratio;
          height *= ratio;
        }

        canvas.width = width;
        canvas.height = height;

        // 绘制压缩后的图片
        ctx?.drawImage(img, 0, 0, width, height);

        // 转换为Blob
        canvas.toBlob(
          (blob) => {
            if (blob) {
              const compressedFile = new File([blob], file.name, {
                type: `image/${format}`,
                lastModified: Date.now(),
              });
              resolve(compressedFile);
            } else {
              reject(new Error('图片压缩失败'));
            }
          },
          `image/${format}`,
          quality
        );
      };

      img.onerror = () => reject(new Error('图片加载失败'));
      img.src = URL.createObjectURL(file);
    });
  }

  /**
   * 验证是否为有效的图片文件
   */
  private static isValidImageFile(file: File): boolean {
    const validTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/gif',
      'image/webp',
      'image/svg+xml',
    ];

    return validTypes.includes(file.type);
  }

  /**
   * 获取文件预览URL
   */
  static getPreviewUrl(file: File): string {
    return URL.createObjectURL(file);
  }

  /**
   * 释放预览URL
   */
  static revokePreviewUrl(url: string): void {
    URL.revokeObjectURL(url);
  }

  /**
   * 格式化文件大小
   */
  static formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
}

// 导出便捷方法
export const {
  uploadImage,
  uploadFile,
  uploadImages,
  uploadImageFromUrl,
  deleteFile,
  getFileInfo,
  compressImage,
  getPreviewUrl,
  revokePreviewUrl,
  formatFileSize,
} = UploadService;
