#!/usr/bin/env node

/**
 * 开发规则检查脚本
 * 用于检查代码是否符合项目规范
 */

const fs = require('fs');
const path = require('path');

// 检查规则
const rules = {
  // 文件大小限制
  maxFileSize: 200,
  
  // 禁止的文件名
  forbiddenNames: [],
  
  // 必须的目录结构
  requiredDirs: [
    'src/components',
    'src/hooks',
    'src/stores',
    'src/utils',
    'src/types',
    'src/constants'
  ],
  
  // 必须的文件
  requiredFiles: [
    'PROJECT_FEATURES.md',
    'PROJECT_STRUCTURE.md',
    '.cursorrules',
    '.eslintrc.js',
    '.prettierrc'
  ]
};

// 检查文件大小
function checkFileSize(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split('\n').filter(line => line.trim());
  
  if (lines.length > rules.maxFileSize) {
    console.warn(`⚠️  文件过大: ${filePath} (${lines.length} 行)`);
    return false;
  }
  
  return true;
}

// 检查文件命名
function checkFileName(filePath) {
  const fileName = path.basename(filePath);
  
  if (rules.forbiddenNames.includes(fileName)) {
    console.warn(`⚠️  文件名不规范: ${filePath}`);
    return false;
  }
  
  return true;
}

// 检查目录结构
function checkDirectoryStructure() {
  console.log('📁 检查目录结构...');
  
  rules.requiredDirs.forEach(dir => {
    if (!fs.existsSync(dir)) {
      console.warn(`⚠️  缺少必需目录: ${dir}`);
    } else {
      console.log(`✅ ${dir}`);
    }
  });
}

// 检查必需文件
function checkRequiredFiles() {
  console.log('\n📄 检查必需文件...');
  
  rules.requiredFiles.forEach(file => {
    if (!fs.existsSync(file)) {
      console.warn(`⚠️  缺少必需文件: ${file}`);
    } else {
      console.log(`✅ ${file}`);
    }
  });
}

// 检查TypeScript文件
function checkTypeScriptFiles(dir = 'src') {
  console.log('\n🔍 检查TypeScript文件...');
  
  if (!fs.existsSync(dir)) {
    console.warn(`⚠️  目录不存在: ${dir}`);
    return;
  }
  
  const files = getAllFiles(dir, ['.ts', '.tsx']);
  let totalLines = 0;
  let largeFiles = 0;
  
  files.forEach(file => {
    const isValid = checkFileSize(file) && checkFileName(file);
    if (!isValid) {
      largeFiles++;
    }
    
    const content = fs.readFileSync(file, 'utf8');
    const lines = content.split('\n').filter(line => line.trim());
    totalLines += lines.length;
  });
  
  console.log(`📊 统计信息:`);
  console.log(`   - 总文件数: ${files.length}`);
  console.log(`   - 总代码行数: ${totalLines}`);
  console.log(`   - 过大文件数: ${largeFiles}`);
}

// 获取所有文件
function getAllFiles(dir, extensions) {
  const files = [];
  
  function traverse(currentDir) {
    const items = fs.readdirSync(currentDir);
    
    items.forEach(item => {
      const fullPath = path.join(currentDir, item);
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory()) {
        traverse(fullPath);
      } else if (stat.isFile()) {
        const ext = path.extname(fullPath);
        if (extensions.includes(ext)) {
          files.push(fullPath);
        }
      }
    });
  }
  
  traverse(dir);
  return files;
}

// 检查导入路径
function checkImportPaths() {
  console.log('\n🔗 检查导入路径...');
  
  const files = getAllFiles('src', ['.ts', '.tsx']);
  let relativeImports = 0;
  
  files.forEach(file => {
    const content = fs.readFileSync(file, 'utf8');
    const lines = content.split('\n');
    
    lines.forEach((line, index) => {
      if (line.includes('import') && line.includes('from')) {
        const match = line.match(/from\s+['"]([^'"]+)['"]/);
        if (match) {
          const importPath = match[1];
          if (importPath.startsWith('.') && !importPath.includes('@/')) {
            console.warn(`⚠️  相对路径导入: ${file}:${index + 1} - ${importPath}`);
            relativeImports++;
          }
        }
      }
    });
  });
  
  if (relativeImports === 0) {
    console.log('✅ 所有导入都使用了绝对路径');
  } else {
    console.log(`⚠️  发现 ${relativeImports} 个相对路径导入`);
  }
}

// 主函数
function main() {
  console.log('🚀 开始检查项目规范...\n');
  
  checkDirectoryStructure();
  checkRequiredFiles();
  checkTypeScriptFiles();
  checkImportPaths();
  
  console.log('\n✨ 检查完成！');
  console.log('\n💡 建议:');
  console.log('   - 定期运行此脚本检查代码规范');
  console.log('   - 修复所有警告以保持代码质量');
  console.log('   - 遵循 .cursorrules 中的开发规范');
}

// 运行检查
if (require.main === module) {
  main();
}

module.exports = {
  checkFileSize,
  checkFileName,
  checkDirectoryStructure,
  checkRequiredFiles,
  checkTypeScriptFiles,
  checkImportPaths
};
