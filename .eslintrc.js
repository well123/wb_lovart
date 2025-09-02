module.exports = {
  extends: [
    'next/core-web-vitals',
    'prettier'
  ],
  plugins: ['react-hooks'],
  rules: {
    // 组件规范 - 暂时放宽，允许函数声明
    'react/function-component-definition': 'off',
    'react/jsx-filename-extension': [
      'error',
      {
        extensions: ['.tsx']
      }
    ],
    'react/jsx-props-no-spreading': 'off',
    'react/prop-types': 'off',
    'react/react-in-jsx-scope': 'off',

    // Hooks规范
    'react-hooks/rules-of-hooks': 'error',
    'react-hooks/exhaustive-deps': 'off', // 暂时关闭，避免过度警告

    // 代码质量
    'no-console': 'off', // 暂时关闭，开发阶段需要console
    'no-debugger': 'error',
    'prefer-const': 'error',
    'no-var': 'error',

    // 文件大小限制 - 调整为更合理的值
    'max-lines': [
      'warn',
      {
        max: 500,
        skipBlankLines: true,
        skipComments: true
      }
    ],
    'max-lines-per-function': [
      'warn',
      {
        max: 150,
        skipBlankLines: true,
        skipComments: true
      }
    ]
  }
};
