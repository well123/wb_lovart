# 开发指南

## 🚀 快速开始

### 环境要求
- Node.js >= 18.0.0
- pnpm >= 8.0.0

### 安装依赖
```bash
pnpm install
```

### 启动开发服务器
```bash
pnpm dev
```

### 构建生产版本
```bash
pnpm build
```

## 📋 开发规范

### 代码风格
项目使用 ESLint + Prettier 进行代码格式化：

```bash
# 检查代码风格
pnpm lint

# 自动修复代码风格问题
pnpm lint:fix

# 格式化代码
pnpm format

# 检查格式化
pnpm format:check
```

### 类型检查
```bash
pnpm type-check
```

### 代码规范检查
```bash
# 检查项目规范
pnpm check-rules

# 查看代码统计
pnpm code-stats
```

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

# 创建工具函数
pnpm create:util imageUtils

# 创建类型定义
pnpm create:type ImageTypes
```

或者直接使用脚本：

```bash
# 创建组件
node scripts/create-component.js Button

# 创建Hook
node scripts/create-component.js useImage hook

# 创建Store
node scripts/create-component.js imageStore store
```

### 目录结构
```
src/
├── components/          # React组件
│   ├── common/         # 通用组件
│   ├── canvas/         # 画布相关组件
│   ├── tools/          # 工具组件
│   ├── panels/         # 面板组件
│   ├── ai/             # AI功能组件
│   └── layout/         # 布局组件
├── hooks/              # 自定义Hooks
├── stores/             # 状态管理
├── utils/              # 工具函数
├── types/              # TypeScript类型定义
├── constants/          # 常量定义
└── styles/             # 样式文件
```

## 🎯 开发原则

### 1. AI优先原则
- AI功能是核心，其他功能都是辅助
- 优先实现AI图像处理的核心能力
- 用户体验围绕AI交互设计

### 2. 简单易用原则
- 降低技术门槛，让非专业用户也能使用
- 自然语言交互优先
- 场景化工作流简化操作

### 3. 代码复用原则
- 识别重复代码，提取通用组件
- 创建可复用的UI组件和Hooks
- 避免重复实现相同功能

### 4. 性能优先原则
- 组件渲染时间控制在16ms以内
- 使用React.memo优化渲染
- 合理使用useCallback和useMemo

## 📝 开发流程

### 新功能开发
1. **确认功能优先级**
   - 查看 `PROJECT_FEATURES.md` 了解功能优先级
   - 确认功能属于哪个模块

2. **创建组件/文件**
   ```bash
   # 创建组件
   pnpm create:component ComponentName
   
   # 创建Hook
   pnpm create:hook useHookName
   ```

3. **实现功能**
   - 遵循组件结构规范
   - 添加完整的类型定义
   - 实现核心逻辑

4. **测试验证**
   - 编写单元测试
   - 手动测试功能
   - 检查性能影响

5. **更新文档**
   - 更新 `PROJECT_FEATURES.md`
   - 添加使用示例
   - 更新开发指南

### 代码重构
1. **识别重复代码**
   - 使用 `pnpm check-rules` 检查代码重复
   - 识别可复用的组件和逻辑

2. **提取通用组件**
   - 创建通用组件
   - 更新导入路径
   - 验证功能正常

3. **优化性能**
   - 检查组件渲染性能
   - 优化关键路径
   - 减少不必要的重渲染

## 🔧 常用开发模式

### 组件开发模式
```typescript
import React from 'react';
import { useCanvasStore } from '@/stores/canvas';
import type { ComponentProps } from './types';

interface Props extends ComponentProps {
  // 组件属性
}

export const ComponentName: React.FC<Props> = ({ children, ...props }) => {
  // Hooks
  const { state, actions } = useCanvasStore();
  
  // 事件处理
  const handleClick = () => {
    // 处理逻辑
  };
  
  // 渲染
  return (
    <div className="component-name" {...props}>
      {children}
    </div>
  );
};

ComponentName.displayName = 'ComponentName';
```

### Hook开发模式
```typescript
import { useState, useEffect } from 'react';

export const useCustomHook = () => {
  const [state, setState] = useState();
  
  useEffect(() => {
    // 初始化逻辑
  }, []);
  
  return {
    state,
    // 其他返回值
  };
};
```

### Store开发模式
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

## 🧪 测试指南

### 单元测试
```bash
# 运行所有测试
pnpm test

# 运行特定测试
pnpm test ComponentName

# 测试覆盖率
pnpm test --coverage
```

### 测试规范
- 核心业务逻辑必须有测试
- 工具函数测试覆盖率 > 80%
- 组件测试覆盖率 > 60%

## 📊 性能监控

### 性能指标
- 组件渲染时间 < 16ms
- 包大小 < 2MB
- 首屏加载时间 < 3s

### 性能检查
```bash
# 构建分析
pnpm build --analyze

# 性能监控
pnpm dev --profile
```

## 🐛 调试指南

### 开发调试
```bash
# 启动开发服务器
pnpm dev

# 打开浏览器开发者工具
# 使用 React Developer Tools
# 使用 Redux DevTools (如果使用)
```

### 错误处理
- 使用 try-catch 处理异步错误
- 提供友好的错误提示
- 记录错误日志

## 📚 学习资源

### 技术栈
- [Next.js](https://nextjs.org/docs)
- [React](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/docs/)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Zustand](https://github.com/pmndrs/zustand)
- [Konva.js](https://konvajs.org/docs/)

### 项目文档
- [项目功能规划](./PROJECT_FEATURES.md)
- [项目结构规范](./PROJECT_STRUCTURE.md)
- [Cursor开发规则](./.cursorrules)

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

---

*最后更新: 2024-01-XX*

