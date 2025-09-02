// 服务层统一导出

// API客户端
export { apiClient, get, post, put, del, patch, upload } from '@/utils/apiClient';
import { get, post, put, del, patch, upload } from '@/utils/apiClient';

// AI服务
export { AIService } from './aiService';
import { AIService } from './aiService';
export {
  generateImage,
  enhanceImage,
  removeBackground,
  smartCrop,
  expandImage,
  translateText,
  batchProcess,
  getTaskStatus,
  cancelTask,
} from './aiService';

// 上传服务
export { UploadService } from './uploadService';
import { UploadService } from './uploadService';
export {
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
} from './uploadService';

// 便捷的API调用方法
export const api = {
  // AI相关
  ai: {
    generateImage: AIService.generateImage,
    enhanceImage: AIService.enhanceImage,
    removeBackground: AIService.removeBackground,
    smartCrop: AIService.smartCrop,
    expandImage: AIService.expandImage,
    translateText: AIService.translateText,
    batchProcess: AIService.batchProcess,
    getTaskStatus: AIService.getTaskStatus,
    cancelTask: AIService.cancelTask,
  },
  
  // 上传相关
  upload: {
    image: UploadService.uploadImage,
    file: UploadService.uploadFile,
    images: UploadService.uploadImages,
    fromUrl: UploadService.uploadImageFromUrl,
    delete: UploadService.deleteFile,
    info: UploadService.getFileInfo,
    compress: UploadService.compressImage,
  },
  
  // 通用HTTP方法
  http: {
    get,
    post,
    put,
    delete: del,
    patch,
    upload,
  },
};
