# 🚀 统一API客户端模块

## 📋 概述

我们为您的AI图像编辑器项目创建了一个完整的统一API客户端模块，基于axios构建，提供类型安全、错误处理、拦截器等企业级功能。

## 📁 文件结构

```
src/
├── types/
│   └── api.ts                    # API相关类型定义
├── utils/
│   └── apiClient.ts              # API客户端核心类
├── services/
│   ├── index.ts                  # 服务层统一导出
│   ├── aiService.ts              # AI相关API服务
│   └── uploadService.ts          # 文件上传服务
├── components/
│   └── examples/
│       └── ApiExample.tsx        # 使用示例组件
└── docs/
    └── API_USAGE.md              # 详细使用文档
```

## ✨ 主要特性

### 🔧 API客户端核心 (`apiClient.ts`)
- ✅ **基于axios**：企业级HTTP客户端
- ✅ **自动错误处理**：统一的错误处理和用户提示
- ✅ **请求拦截器**：自动添加认证token、请求ID
- ✅ **响应拦截器**：统一响应格式处理
- ✅ **重试机制**：网络失败自动重试
- ✅ **超时控制**：可配置的请求超时
- ✅ **加载状态**：集成loading状态管理
- ✅ **认证管理**：token存储和管理

### 🤖 AI服务 (`aiService.ts`)
- ✅ **图片生成**：AI图片生成API封装
- ✅ **图片增强**：放大、降噪、着色等
- ✅ **背景移除**：智能背景移除
- ✅ **智能裁剪**：基于内容的智能裁剪
- ✅ **图片扩展**：AI图片扩展
- ✅ **文字翻译**：OCR + 翻译
- ✅ **批量处理**：批量图片处理
- ✅ **任务管理**：长时间任务状态管理

### 📤 上传服务 (`uploadService.ts`)
- ✅ **单文件上传**：带进度回调的文件上传
- ✅ **批量上传**：多文件并发上传
- ✅ **图片压缩**：客户端图片压缩
- ✅ **URL上传**：从URL上传图片
- ✅ **文件管理**：删除、获取文件信息
- ✅ **格式验证**：文件类型和大小验证
- ✅ **预览管理**：文件预览URL管理

### 🛡️ 类型安全 (`api.ts`)
- ✅ **完整类型定义**：所有API的TypeScript类型
- ✅ **泛型支持**：类型安全的API调用
- ✅ **错误类型**：标准化的错误类型定义
- ✅ **响应格式**：统一的API响应格式

## 🎯 快速使用

### 1. 基础导入
```typescript
import { api } from '@/services';
```

### 2. AI功能
```typescript
// 生成图片
const result = await api.ai.generateImage({
  prompt: "一只可爱的小猫",
  width: 512,
  height: 512
});

// 增强图片
const enhanced = await api.ai.enhanceImage({
  imageUrl: "https://example.com/image.jpg",
  type: "upscale"
});

// 移除背景
const removed = await api.ai.removeBackground({
  imageUrl: "https://example.com/image.jpg"
});
```

### 3. 文件上传
```typescript
// 上传图片
const result = await api.upload.image(
  file,
  (progress) => console.log(`进度: ${progress}%`)
);

// 批量上传
const results = await api.upload.images(files);

// 图片压缩
const compressed = await api.upload.compress(file, {
  quality: 0.8,
  maxWidth: 1920
});
```

### 4. HTTP请求
```typescript
// GET请求
const data = await api.http.get('/api/users', { page: 1 });

// POST请求
const result = await api.http.post('/api/users', userData);

// 文件上传
const uploaded = await api.http.upload('/api/upload', file);
```

## 🔧 配置

### 环境变量 (`.env`)
```bash
# API配置
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000
NEXT_PUBLIC_APP_ENV=development

# AI API Keys
OPENAI_API_KEY=your_openai_api_key_here
STABILITY_API_KEY=your_stability_api_key_here

# 文件上传配置
MAX_FILE_SIZE=10485760
ALLOWED_FILE_TYPES=image/jpeg,image/png,image/gif,image/webp
```

### 自定义客户端
```typescript
import { ApiClient } from '@/utils/apiClient';

const customClient = new ApiClient({
  baseURL: 'https://api.example.com',
  timeout: 30000,
  retries: 5
});
```

## 🛠️ 错误处理

### 自动错误处理
- **401**: 自动清除token并跳转登录
- **403**: 显示权限错误提示
- **404**: 显示资源不存在提示
- **429**: 显示请求限流提示
- **500**: 显示服务器错误提示
- **网络错误**: 显示连接错误提示

### 自定义错误处理
```typescript
try {
  const result = await api.ai.generateImage(request);
} catch (error) {
  if (error.statusCode === 429) {
    console.log('请求过于频繁');
  }
}

// 禁用自动错误提示
const result = await api.ai.generateImage(
  request,
  { showError: false }
);
```

## 📊 已更新的文件

### 新创建的文件
1. ✅ `src/types/api.ts` - API类型定义
2. ✅ `src/utils/apiClient.ts` - API客户端核心
3. ✅ `src/services/aiService.ts` - AI服务封装
4. ✅ `src/services/uploadService.ts` - 上传服务封装
5. ✅ `src/services/index.ts` - 服务统一导出
6. ✅ `src/components/examples/ApiExample.tsx` - 使用示例
7. ✅ `docs/API_USAGE.md` - 详细使用文档

### 更新的文件
1. ✅ `src/types/index.ts` - 添加API类型导出
2. ✅ `src/stores/aiStore.ts` - 使用新的AI服务
3. ✅ `env.example` - 添加API相关环境变量

## 🎉 优势对比

### 之前 ❌
- 分散的fetch调用
- 没有统一的错误处理
- 缺乏类型安全
- 重复的请求逻辑
- 没有拦截器
- 手动处理loading状态

### 现在 ✅
- 统一的API客户端
- 自动错误处理和用户提示
- 完整的TypeScript类型
- 可复用的服务封装
- 请求/响应拦截器
- 自动loading状态管理
- 文件上传进度回调
- 图片压缩功能
- 批量处理支持
- 认证token管理

## 📚 使用文档

详细的使用文档请查看：`docs/API_USAGE.md`

## 🚀 下一步

1. **集成到现有组件**：将现有的fetch调用替换为新的API客户端
2. **添加更多服务**：根据需要添加更多业务服务
3. **完善错误处理**：根据具体业务需求调整错误处理逻辑
4. **性能优化**：添加请求缓存、防抖等优化
5. **监控集成**：集成API监控和分析

---

🎯 **现在您的项目拥有了企业级的API客户端架构，可以更高效、更安全地处理所有API请求！**
