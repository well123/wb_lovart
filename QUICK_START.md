# 快速开始指南

## 🚀 项目概述

这是一个基于AI的智能图像处理平台，旨在降低图像处理的技术门槛，让任何人都能通过AI轻松完成专业的图像处理任务。

## 📋 环境要求

- Node.js >= 18.0.0
- pnpm >= 8.0.0

## ⚡ 快速开始

### 1. 安装依赖
```bash
pnpm install
```

### 2. 启动开发服务器
```bash
pnpm dev
```

### 3. 打开浏览器
访问 [http://localhost:3000](http://localhost:3000)

## 🛠️ 开发工具

### 组件生成器
快速创建符合规范的组件：

```bash
# 创建React组件
pnpm create:component Button

# 创建自定义Hook
pnpm create:hook useImage

# 创建状态管理
pnpm create:store imageStore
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

## 🎯 核心功能

### AI图像处理
- **AI图像生成** - 通过文字描述生成图像
- **去白底** - 自动移除图像背景
- **图像增强** - 提升图像质量和清晰度
- **智能裁剪** - 智能识别并裁剪图像
- **图像扩展** - 扩展图像边界和内容
- **文字翻译** - 翻译图像中的文字

### 传统编辑工具
- **选择工具** - 选择和编辑图层
- **画笔工具** - 自由绘制
- **文字工具** - 添加和编辑文字
- **裁剪工具** - 裁剪图像
- **吸管工具** - 拾取颜色

### 场景化工作流
- **产品摄影** - 优化产品图片
- **人像美化** - 美化人像
- **风景增强** - 增强风景照片
- **文档处理** - 优化文档图片

## 🔧 开发规范

### 代码风格
- 使用 TypeScript 进行类型检查
- 遵循 ESLint 和 Prettier 规范
- 文件大小控制在 200 行以内
- 使用绝对路径导入 (`@/components/...`)

### 组件开发
```typescript
import React from 'react';
import type { ComponentProps } from './types';

interface Props extends ComponentProps {
  // 组件属性
}

export const ComponentName: React.FC<Props> = ({ children, ...props }) => {
  // 组件逻辑
  return (
    <div className="component-name" {...props}>
      {children}
    </div>
  );
};

ComponentName.displayName = 'ComponentName';
```

### 状态管理
```typescript
import { create } from 'zustand';

interface State {
  // 状态定义
}

interface Actions {
  // 动作定义
}

export const useStore = create<State & Actions>((set) => ({
  // 初始状态和动作
}));
```

## 📚 常用资源

### 文档
- [项目功能规划](./PROJECT_FEATURES.md)
- [项目结构规范](./PROJECT_STRUCTURE.md)
- [开发指南](./DEVELOPMENT_GUIDE.md)
- [项目优化总结](./PROJECT_OPTIMIZATION_SUMMARY.md)

### 技术栈
- **前端框架**: Next.js + React
- **状态管理**: Zustand
- **样式**: Tailwind CSS
- **画布**: Konva.js
- **类型检查**: TypeScript
- **代码规范**: ESLint + Prettier

### 快捷键
- `V` - 选择工具
- `H` - 移动工具
- `B` - 画笔工具
- `T` - 文字工具
- `C` - 裁剪工具
- `Ctrl+Z` - 撤销
- `Ctrl+Y` - 重做
- `Delete` - 删除图层

## 🚨 常见问题

### Q: 如何添加新的AI功能？
A: 
1. 在 `src/components/ai/` 目录下创建组件
2. 在 `src/stores/ai/` 目录下添加状态管理
3. 在 `src/types/ai.ts` 中添加类型定义
4. 更新 `PROJECT_FEATURES.md`

### Q: 如何优化组件性能？
A:
1. 使用 React.memo 包装组件
2. 合理使用 useCallback 和 useMemo
3. 避免在渲染函数中创建对象
4. 使用 React DevTools Profiler 分析

### Q: 如何处理TypeScript错误？
A:
1. 运行 `pnpm type-check` 检查类型错误
2. 添加完整的类型定义
3. 使用类型断言（谨慎使用）
4. 查看 TypeScript 官方文档

## 🤝 贡献指南

### 提交规范
```bash
# 功能开发
git commit -m "feat: 添加AI图像生成功能"

# 问题修复
git commit -m "fix: 修复图像上传问题"

# 文档更新
git commit -m "docs: 更新开发指南"

# 代码重构
git commit -m "refactor: 重构图像处理逻辑"
```

### 代码审查
1. 检查命名规范
2. 验证类型定义完整性
3. 确认代码复用情况
4. 检查性能影响

## 📞 获取帮助

- 查看项目文档
- 运行 `pnpm check-rules` 检查规范
- 查看控制台错误信息
- 参考技术栈官方文档

---

*开始你的AI图像处理之旅吧！* 🎨✨
