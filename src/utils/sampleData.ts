import { Layer } from '@/types';

// 示例图片数据 (使用placeholder图片)
export const sampleLayers: Layer[] = [
  {
    id: 'sample_1',
    type: 'image',
    name: '示例图片 1',
    visible: true,
    locked: false,
    opacity: 1,
    blendMode: 'normal',
    data: {
      src: 'https://picsum.photos/400/300?random=1',
      x: 100,
      y: 100,
      width: 400,
      height: 300,
      rotation: 0,
      scaleX: 1,
      scaleY: 1,
    },
  },
  {
    id: 'sample_2',
    type: 'image',
    name: '示例图片 2',
    visible: true,
    locked: false,
    opacity: 0.8,
    blendMode: 'normal',
    data: {
      src: 'https://picsum.photos/300/400?random=2',
      x: 300,
      y: 200,
      width: 300,
      height: 400,
      rotation: 15,
      scaleX: 1,
      scaleY: 1,
    },
  },
];

// 生成随机颜色
export const getRandomColor = () => {
  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
    '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9'
  ];
  return colors[Math.floor(Math.random() * colors.length)];
};

// 生成示例形状图层
export const createShapeLayer = (type: 'circle' | 'rectangle' | 'triangle'): Layer => {
  return {
    id: `shape_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    type: 'shape',
    name: `${type === 'circle' ? '圆形' : type === 'rectangle' ? '矩形' : '三角形'}`,
    visible: true,
    locked: false,
    opacity: 1,
    blendMode: 'normal',
    data: {
      type,
      x: 200 + Math.random() * 200,
      y: 150 + Math.random() * 150,
      width: 100 + Math.random() * 100,
      height: 100 + Math.random() * 100,
      fill: getRandomColor(),
      stroke: '#333',
      strokeWidth: 2,
      rotation: Math.random() * 45,
      scaleX: 1,
      scaleY: 1,
    },
  };
};

// 生成示例文字图层
export const createTextLayer = (text: string = '示例文字'): Layer => {
  return {
    id: `text_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    type: 'text',
    name: '文字图层',
    visible: true,
    locked: false,
    opacity: 1,
    blendMode: 'normal',
    data: {
      text,
      x: 150 + Math.random() * 200,
      y: 100 + Math.random() * 200,
      fontSize: 24, // 固定字体大小
      fontFamily: 'Arial',
      fill: getRandomColor(),
      rotation: 0,
      scaleX: 1,
      scaleY: 1,
    },
  };
};



