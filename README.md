# AI图像处理平台

一个基于AI的智能图像处理平台，通过自然语言交互和场景化工作流，让用户能够简单高效地生成、编辑和处理图像。核心价值是**降低图像处理的技术门槛**，让任何人都能通过AI轻松完成专业的图像处理任务。

## 🌟 核心功能

### 🤖 AI图像生成
- 文本到图像生成 (ChatGPT Image Generation)
- 图像风格控制
- 生成参数调整
- 生成历史记录

### 🎯 AI图像处理
- **AI去白底/抠图** - 智能背景移除
- **AI智能裁剪** - 内容感知裁剪
- **AI图像扩展** - 智能扩图
- **AI文字翻译** - 图像文字翻译
- **AI图像增强** - 质量提升和修复

### 💬 AI对话交互
- 自然语言图像处理指令
- ChatGPT API集成
- 对话式图像编辑
- 智能指令解析

### 🔄 场景化工作流
- 预设场景模板
- 多步骤自动化处理
- Agent执行引擎
- 场景结果预览

### 📦 批量处理
- 批量上传和处理
- 批量任务管理
- 批量结果导出
- 处理进度跟踪

## 🛠️ 技术栈

- **前端**: Next.js 14 + React 18 + TypeScript
- **画布**: Konva.js / Fabric.js
- **样式**: Tailwind CSS + Headless UI
- **状态管理**: Zustand
- **动画**: Framer Motion
- **图像处理**: Sharp.js
- **AI集成**: OpenAI API / Stability AI

## 🚀 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

## 📁 项目结构

```
src/
├── components/          # React组件
│   ├── common/         # 通用组件 (Slider, Panel等)
│   ├── canvas/         # 画布相关组件
│   ├── tools/          # 工具组件 (画笔, 文字等)
│   ├── panels/         # 面板组件 (属性, 图层等)
│   ├── ai/             # AI功能组件
│   └── layout/         # 布局组件
├── hooks/              # 自定义Hooks
├── stores/             # 状态管理 (Zustand)
├── utils/              # 工具函数
├── types/              # TypeScript类型定义
├── constants/          # 常量定义
└── styles/             # 样式文件
```

## 🛠️ 开发工具

### 组件生成器
```bash
# 创建React组件
pnpm create:component ComponentName

# 创建自定义Hook
pnpm create:hook useHookName

# 创建状态管理
pnpm create:store storeName
```

### 代码检查
```bash
# 检查项目规范
pnpm check-rules

# 代码格式化
pnpm format

# 代码检查
pnpm lint
```

## 📚 开发文档

- [项目功能规划](./PROJECT_FEATURES.md)
- [项目结构规范](./PROJECT_STRUCTURE.md)
- [开发指南](./DEVELOPMENT_GUIDE.md)
- [快速开始指南](./QUICK_START.md)
- [项目优化总结](./PROJECT_OPTIMIZATION_SUMMARY.md)

## 📋 功能规划

详细的功能规划和开发优先级请查看 [PROJECT_FEATURES.md](./PROJECT_FEATURES.md)

### 🎯 当前开发重点
- 🔴 **P0核心AI功能**：AI图像生成、AI图像处理、AI对话交互
- 🟡 **P1重要辅助功能**：场景化工作流、批量处理、基础编辑
- 🟢 **P2增强功能**：高级AI功能、场景模板、协作功能
- 🔵 **P3边缘功能**：用户系统、计费系统、API接口

## 🔧 环境变量

创建 `.env.local` 文件：

```env
OPENAI_API_KEY=your_openai_api_key
STABILITY_API_KEY=your_stability_api_key
CLOUDINARY_URL=your_cloudinary_url
```

## 📄 许可证

MIT License

