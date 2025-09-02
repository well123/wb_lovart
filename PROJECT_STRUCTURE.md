# 项目结构规范

## 📁 目录结构

```
src/
├── components/           # React组件
│   ├── common/          # 通用组件
│   │   ├── Button/      # 按钮组件
│   │   ├── Modal/       # 模态框组件
│   │   ├── Panel/       # 面板组件
│   │   └── index.ts     # 统一导出
│   ├── canvas/          # 画布相关组件
│   │   ├── Canvas/      # 主画布组件
│   │   ├── Layer/       # 图层组件
│   │   ├── Transformer/ # 变换组件
│   │   └── index.ts     # 统一导出
│   ├── tools/           # 工具组件
│   │   ├── Brush/       # 画笔工具
│   │   ├── Text/        # 文字工具
│   │   ├── Crop/        # 裁剪工具
│   │   └── index.ts     # 统一导出
│   ├── panels/          # 面板组件
│   │   ├── Properties/  # 属性面板
│   │   ├── Layers/      # 图层面板
│   │   ├── Tools/       # 工具面板
│   │   └── index.ts     # 统一导出
│   ├── ai/              # AI功能组件
│   │   ├── Chat/        # AI对话组件
│   │   ├── Generate/    # AI生成组件
│   │   ├── Process/     # AI处理组件
│   │   └── index.ts     # 统一导出
│   └── layout/          # 布局组件
│       ├── Toolbar/     # 工具栏
│       ├── Sidebar/     # 侧边栏
│       └── index.ts     # 统一导出
├── hooks/               # 自定义Hooks
│   ├── canvas/          # 画布相关Hooks
│   ├── tools/           # 工具相关Hooks
│   ├── ai/              # AI相关Hooks
│   └── common/          # 通用Hooks
├── stores/              # 状态管理
│   ├── canvas/          # 画布状态
│   ├── tools/           # 工具状态
│   ├── ai/              # AI状态
│   └── index.ts         # 统一导出
├── utils/               # 工具函数
│   ├── image/           # 图像处理工具
│   ├── performance/     # 性能优化工具
│   ├── animation/       # 动画工具
│   ├── validation/      # 验证工具
│   └── common/          # 通用工具
├── types/               # TypeScript类型定义
│   ├── canvas.ts        # 画布类型
│   ├── tools.ts         # 工具类型
│   ├── ai.ts            # AI类型
│   └── common.ts        # 通用类型
├── constants/           # 常量定义
│   ├── tools.ts         # 工具常量
│   ├── ai.ts            # AI常量
│   └── ui.ts            # UI常量
├── styles/              # 样式文件
│   ├── components/      # 组件样式
│   ├── themes/          # 主题样式
│   └── globals.css      # 全局样式
└── pages/               # Next.js页面
    ├── api/             # API路由
    └── editor/          # 编辑器页面
```

## 📋 命名规范

### 文件命名
- **组件文件**: PascalCase (如: `Button.tsx`, `ImagePanel.tsx`)
- **工具文件**: camelCase (如: `imageFilters.ts`, `performanceUtils.ts`)
- **类型文件**: camelCase (如: `canvasTypes.ts`, `aiTypes.ts`)
- **常量文件**: camelCase (如: `toolConstants.ts`, `aiConstants.ts`)

### 目录命名
- **组件目录**: camelCase (如: `components/`, `panels/`)
- **工具目录**: camelCase (如: `utils/`, `hooks/`)

### 变量命名
- **组件**: PascalCase (如: `Button`, `ImagePanel`)
- **函数**: camelCase (如: `handleClick`, `processImage`)
- **常量**: UPPER_SNAKE_CASE (如: `MAX_FILE_SIZE`, `DEFAULT_OPACITY`)
- **类型**: PascalCase (如: `CanvasState`, `ToolConfig`)

## 🔧 组件规范

### 组件结构
```typescript
// 1. 导入
import React from 'react';
import { useCanvasStore } from '@/stores/canvas';
import { Button } from '@/components/common/Button';
import type { ComponentProps } from './types';

// 2. 类型定义
interface Props extends ComponentProps {
  // 组件属性
}

// 3. 组件定义
export const ComponentName: React.FC<Props> = ({ prop1, prop2 }) => {
  // 4. Hooks
  const { state, actions } = useCanvasStore();
  
  // 5. 事件处理
  const handleClick = () => {
    // 处理逻辑
  };
  
  // 6. 渲染
  return (
    <div className="component-name">
      {/* 组件内容 */}
    </div>
  );
};

// 7. 默认属性
ComponentName.defaultProps = {
  // 默认属性
};

// 8. 显示名称
ComponentName.displayName = 'ComponentName';
```

### 组件分类
- **展示组件**: 只负责渲染，不包含业务逻辑
- **容器组件**: 包含业务逻辑，管理状态
- **高阶组件**: 用于组件复用和逻辑抽象

## 🎯 代码复用规范

### 1. 通用组件
- 创建可复用的UI组件
- 支持自定义样式和属性
- 提供合理的默认值

### 2. 自定义Hooks
- 提取可复用的逻辑
- 按功能分类组织
- 提供清晰的接口

### 3. 工具函数
- 纯函数，无副作用
- 单一职责原则
- 完整的类型定义

### 4. 状态管理
- 按功能模块组织
- 避免状态重复
- 提供清晰的API

## 📝 文件组织规则

### 1. 单一职责
- 每个文件只负责一个功能
- 文件大小控制在200行以内
- 复杂组件拆分为多个文件

### 2. 依赖关系
- 避免循环依赖
- 清晰的导入路径
- 使用绝对路径导入

### 3. 导出规范
- 每个目录提供index.ts统一导出
- 默认导出组件
- 命名导出工具函数和类型

## 🚀 开发流程

### 1. 新功能开发
1. 在对应目录创建文件
2. 遵循命名规范
3. 添加类型定义
4. 编写测试用例
5. 更新文档

### 2. 重构现有代码
1. 识别重复代码
2. 提取通用组件
3. 更新导入路径
4. 验证功能正常

### 3. 代码审查
1. 检查命名规范
2. 验证类型定义
3. 确认代码复用
4. 检查性能影响

## 📊 质量指标

### 代码质量
- 文件大小: < 200行
- 函数复杂度: < 10
- 类型覆盖率: > 90%
- 测试覆盖率: > 80%

### 性能指标
- 组件渲染时间: < 16ms
- 包大小: < 2MB
- 首屏加载: < 3s

## 🔄 维护规则

### 1. 定期重构
- 每月检查代码重复
- 识别可复用的组件
- 优化导入路径

### 2. 文档更新
- 新功能更新文档
- 维护组件示例
- 更新开发指南

### 3. 依赖管理
- 定期更新依赖
- 移除未使用的包
- 监控包大小

---

*最后更新: 2024-01-XX*
