# API客户端使用指南

## 概述

本项目提供了统一的API客户端，基于axios构建，包含错误处理、重试机制、拦截器等功能。

## 快速开始

### 导入API客户端

```typescript
// 导入统一API对象
import { api } from '@/services';

// 或者导入具体服务
import { AIService, UploadService } from '@/services';

// 或者导入具体方法
import { generateImage, uploadImage } from '@/services';
```

## AI服务使用

### 1. 图片生成

```typescript
import { api } from '@/services';

// 基础使用
const result = await api.ai.generateImage({
  prompt: "一只可爱的猫咪",
  width: 512,
  height: 512
});

if (result.success) {
  console.log('生成的图片URL:', result.imageUrl);
}

// 带配置的使用
const result = await api.ai.generateImage(
  {
    prompt: "一只可爱的猫咪",
    width: 1024,
    height: 1024,
    model: "dall-e-3",
    style: "vivid"
  },
  {
    timeout: 60000,
    showLoading: true,
    showError: true
  }
);
```

### 2. 图片增强

```typescript
// 图片放大
const result = await api.ai.enhanceImage({
  imageUrl: "https://example.com/image.jpg",
  type: "upscale"
});

// 图片降噪
const result = await api.ai.enhanceImage({
  imageUrl: "https://example.com/image.jpg",
  type: "denoise"
});
```

### 3. 背景移除

```typescript
const result = await api.ai.removeBackground({
  imageUrl: "https://example.com/image.jpg",
  options: {
    format: "png",
    quality: 0.9
  }
});
```

### 4. 智能裁剪

```typescript
const result = await api.ai.smartCrop(
  "https://example.com/image.jpg",
  {
    width: 800,
    height: 600,
    focusPoint: { x: 0.5, y: 0.3 },
    preserveFaces: true
  }
);
```

### 5. 批量处理

```typescript
const imageUrls = [
  "https://example.com/image1.jpg",
  "https://example.com/image2.jpg",
  "https://example.com/image3.jpg"
];

const results = await api.ai.batchProcess(
  imageUrls,
  "enhance",
  { type: "upscale" }
);

console.log('批量处理结果:', results);
```

## 文件上传服务

### 1. 单文件上传

```typescript
import { api } from '@/services';

const handleFileUpload = async (file: File) => {
  try {
    const result = await api.upload.image(
      file,
      (progress) => {
        console.log(`上传进度: ${progress}%`);
      }
    );
    
    if (result.success) {
      console.log('上传成功:', result.url);
    }
  } catch (error) {
    console.error('上传失败:', error);
  }
};
```

### 2. 批量上传

```typescript
const handleBatchUpload = async (files: File[]) => {
  const results = await api.upload.images(
    files,
    (fileIndex, progress) => {
      console.log(`文件 ${fileIndex + 1} 上传进度: ${progress}%`);
    }
  );
  
  results.forEach((result, index) => {
    if (result.success) {
      console.log(`文件 ${index + 1} 上传成功:`, result.url);
    } else {
      console.error(`文件 ${index + 1} 上传失败:`, result.error);
    }
  });
};
```

### 3. 图片压缩

```typescript
import { UploadService } from '@/services';

const compressAndUpload = async (file: File) => {
  // 先压缩图片
  const compressedFile = await UploadService.compressImage(file, {
    quality: 0.8,
    maxWidth: 1920,
    maxHeight: 1080,
    format: 'jpeg'
  });
  
  // 再上传压缩后的文件
  const result = await api.upload.image(compressedFile);
  return result;
};
```

## 通用HTTP请求

### 1. GET请求

```typescript
import { api } from '@/services';

// 基础GET请求
const response = await api.http.get('/api/users');

// 带参数的GET请求
const response = await api.http.get('/api/users', {
  page: 1,
  limit: 10,
  search: 'john'
});

// 带配置的GET请求
const response = await api.http.get(
  '/api/users',
  { page: 1 },
  {
    timeout: 10000,
    showLoading: false
  }
);
```

### 2. POST请求

```typescript
// 创建用户
const response = await api.http.post('/api/users', {
  name: 'John Doe',
  email: 'john@example.com'
});

// 带配置的POST请求
const response = await api.http.post(
  '/api/users',
  { name: 'John' },
  {
    timeout: 15000,
    showError: false
  }
);
```

## 错误处理

### 1. 全局错误处理

API客户端会自动处理常见错误：

- **401 未授权**: 自动清除token并跳转登录
- **403 禁止访问**: 显示权限错误提示
- **404 资源不存在**: 显示资源不存在提示
- **429 请求过频**: 显示限流提示
- **500 服务器错误**: 显示服务器错误提示
- **网络错误**: 显示网络连接错误提示

### 2. 自定义错误处理

```typescript
try {
  const result = await api.ai.generateImage({
    prompt: "测试图片"
  });
} catch (error) {
  if (error.statusCode === 429) {
    console.log('请求过于频繁，请稍后再试');
  } else if (error.code === 'NETWORK_ERROR') {
    console.log('网络连接失败');
  } else {
    console.log('其他错误:', error.message);
  }
}
```

### 3. 禁用自动错误提示

```typescript
const result = await api.ai.generateImage(
  { prompt: "测试" },
  { showError: false } // 禁用自动错误提示
);
```

## 认证管理

### 1. 设置认证Token

```typescript
import { apiClient } from '@/services';

// 登录成功后设置token
apiClient.setAuthToken('your-jwt-token');
```

### 2. 清除认证Token

```typescript
// 登出时清除token
apiClient.clearAuthToken();
```

## 高级配置

### 1. 创建自定义API客户端

```typescript
import { ApiClient } from '@/utils/apiClient';

const customClient = new ApiClient({
  baseURL: 'https://api.example.com',
  timeout: 30000,
  retries: 5,
  retryDelay: 2000
});
```

### 2. 获取原始axios实例

```typescript
import { apiClient } from '@/services';

const axiosInstance = apiClient.getAxiosInstance();

// 添加自定义拦截器
axiosInstance.interceptors.request.use((config) => {
  // 自定义请求处理
  return config;
});
```

## 类型安全

所有API方法都提供了完整的TypeScript类型定义：

```typescript
import { AIGenerateRequest, AIGenerateResponse } from '@/types/api';

const request: AIGenerateRequest = {
  prompt: "一只猫",
  width: 512,
  height: 512
};

const response: AIGenerateResponse = await api.ai.generateImage(request);
```

## 性能优化

### 1. 请求缓存

```typescript
// API客户端内置了请求缓存机制
// 相同的GET请求会自动缓存结果
```

### 2. 请求取消

```typescript
// 长时间任务可以取消
const taskId = 'task-123';
await api.ai.cancelTask(taskId);
```

### 3. 并发控制

```typescript
// 批量请求会自动进行并发控制
const promises = imageUrls.map(url => 
  api.ai.enhanceImage({ imageUrl: url, type: 'upscale' })
);

const results = await Promise.all(promises);
```

## 调试和监控

### 1. 请求日志

所有API请求都会在控制台输出详细日志：

```
🚀 API Request: POST /api/ai/generate
✅ API Response: POST /api/ai/generate
❌ API Error: POST /api/ai/generate
```

### 2. 性能监控

```typescript
// 每个请求都会添加请求ID用于追踪
// 可以在网络面板中查看详细信息
```

## 最佳实践

1. **使用类型定义**: 始终使用TypeScript类型定义确保类型安全
2. **错误处理**: 合理处理API错误，提供用户友好的错误信息
3. **加载状态**: 使用`showLoading`配置显示加载状态
4. **超时设置**: 为长时间任务设置合适的超时时间
5. **批量处理**: 对于大量数据使用批量API减少请求次数
6. **缓存策略**: 合理使用缓存减少不必要的网络请求
