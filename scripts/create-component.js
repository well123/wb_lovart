#!/usr/bin/env node

/**
 * 组件模板生成器
 * 用于快速创建符合规范的组件
 */

const fs = require('fs');
const path = require('path');

// 组件模板
const componentTemplate = (name, type = 'component') => `import React from 'react';
import type { ${name}Props } from './types';

interface Props extends ${name}Props {
  // 组件属性
}

export const ${name}: React.FC<Props> = ({ children, ...props }) => {
  // Hooks
  // const { state, actions } = useStore();
  
  // 事件处理
  const handleClick = () => {
    // 处理逻辑
  };
  
  // 渲染
  return (
    <div className="${name.toLowerCase()}" {...props}>
      {children}
    </div>
  );
};

// 默认属性
${name}.defaultProps = {
  // 默认属性
};

// 显示名称
${name}.displayName = '${name}';
`;

// 类型模板
const typesTemplate = (name) => `export interface ${name}Props {
  children?: React.ReactNode;
  className?: string;
  // 其他属性
}
`;

// 测试模板
const testTemplate = (name) => `import { render, screen } from '@testing-library/react';
import { ${name} } from './${name}';

describe('${name}', () => {
  it('renders correctly', () => {
    render(<${name}>Test Content</${name}>);
    expect(screen.getByText('Test Content')).toBeInTheDocument();
  });
});
`;

// 索引模板
const indexTemplate = (name) => `export { ${name} } from './${name}';
export type { ${name}Props } from './types';
`;

// 创建目录
function createDirectory(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
    console.log(`📁 创建目录: ${dirPath}`);
  }
}

// 创建文件
function createFile(filePath, content) {
  if (fs.existsSync(filePath)) {
    console.warn(`⚠️  文件已存在: ${filePath}`);
    return false;
  }
  
  fs.writeFileSync(filePath, content);
  console.log(`📄 创建文件: ${filePath}`);
  return true;
}

// 更新索引文件
function updateIndexFile(dirPath, componentName) {
  const indexPath = path.join(dirPath, 'index.ts');
  let content = '';
  
  if (fs.existsSync(indexPath)) {
    content = fs.readFileSync(indexPath, 'utf8');
  }
  
  const exportLine = `export { ${componentName} } from './${componentName}';\n`;
  
  if (!content.includes(exportLine)) {
    content += exportLine;
    fs.writeFileSync(indexPath, content);
    console.log(`📝 更新索引文件: ${indexPath}`);
  }
}

// 主函数
function createComponent(componentName, componentType = 'component') {
  console.log(`🚀 创建${componentType}: ${componentName}`);
  
  // 确定目录路径
  let dirPath;
  switch (componentType) {
    case 'hook':
      dirPath = path.join('src', 'hooks', componentName);
      break;
    case 'store':
      dirPath = path.join('src', 'stores', componentName);
      break;
    case 'util':
      dirPath = path.join('src', 'utils', componentName);
      break;
    case 'type':
      dirPath = path.join('src', 'types');
      break;
    default:
      dirPath = path.join('src', 'components', componentName);
  }
  
  // 创建目录
  createDirectory(dirPath);
  
  // 创建文件
  if (componentType === 'component') {
    createFile(path.join(dirPath, `${componentName}.tsx`), componentTemplate(componentName));
    createFile(path.join(dirPath, 'types.ts'), typesTemplate(componentName));
    createFile(path.join(dirPath, `${componentName}.test.tsx`), testTemplate(componentName));
    createFile(path.join(dirPath, 'index.ts'), indexTemplate(componentName));
    
    // 更新父级索引文件
    const parentDir = path.dirname(dirPath);
    updateIndexFile(parentDir, componentName);
  } else if (componentType === 'hook') {
    const hookTemplate = `import { useState, useEffect } from 'react';

export const use${componentName} = () => {
  const [state, setState] = useState();
  
  useEffect(() => {
    // 初始化逻辑
  }, []);
  
  return {
    state,
    // 其他返回值
  };
};
`;
    createFile(path.join(dirPath, `use${componentName}.ts`), hookTemplate);
    createFile(path.join(dirPath, 'index.ts'), `export { use${componentName} } from './use${componentName}';\n`);
  } else if (componentType === 'store') {
    const storeTemplate = `import { create } from 'zustand';

interface ${componentName}State {
  // 状态定义
}

interface ${componentName}Actions {
  // 动作定义
}

export const use${componentName}Store = create<${componentName}State & ${componentName}Actions>((set) => ({
  // 初始状态
}));
`;
    createFile(path.join(dirPath, `${componentName}Store.ts`), storeTemplate);
    createFile(path.join(dirPath, 'index.ts'), `export { use${componentName}Store } from './${componentName}Store';\n`);
  } else if (componentType === 'util') {
    const utilTemplate = `/**
 * ${componentName} 工具函数
 */

export const ${componentName} = () => {
  // 工具函数实现
};
`;
    createFile(path.join(dirPath, `${componentName}.ts`), utilTemplate);
    createFile(path.join(dirPath, 'index.ts'), `export { ${componentName} } from './${componentName}';\n`);
  } else if (componentType === 'type') {
    const typeTemplate = `/**
 * ${componentName} 类型定义
 */

export interface ${componentName} {
  // 类型定义
}
`;
    createFile(path.join(dirPath, `${componentName}.ts`), typeTemplate);
  }
  
  console.log(`✨ ${componentName} 创建完成！`);
  console.log(`📁 位置: ${dirPath}`);
}

// 命令行参数处理
function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log('使用方法:');
    console.log('  node scripts/create-component.js <组件名> [类型]');
    console.log('');
    console.log('类型选项:');
    console.log('  component - React组件 (默认)');
    console.log('  hook      - 自定义Hook');
    console.log('  store     - 状态管理');
    console.log('  util      - 工具函数');
    console.log('  type      - 类型定义');
    console.log('');
    console.log('示例:');
    console.log('  node scripts/create-component.js Button');
    console.log('  node scripts/create-component.js useImage hook');
    console.log('  node scripts/create-component.js imageStore store');
    return;
  }
  
  const componentName = args[0];
  const componentType = args[1] || 'component';
  
  // 验证组件名
  if (!/^[A-Z][a-zA-Z0-9]*$/.test(componentName)) {
    console.error('❌ 组件名必须以大写字母开头，只能包含字母和数字');
    return;
  }
  
  // 验证类型
  const validTypes = ['component', 'hook', 'store', 'util', 'type'];
  if (!validTypes.includes(componentType)) {
    console.error(`❌ 无效的类型: ${componentType}`);
    console.error(`有效类型: ${validTypes.join(', ')}`);
    return;
  }
  
  createComponent(componentName, componentType);
}

// 运行脚本
if (require.main === module) {
  main();
}

module.exports = { createComponent };

