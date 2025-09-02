import type { NextApiRequest, NextApiResponse } from 'next';

// 模拟的图片增强API
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }
  
  try {
    const { imageUrl, type } = req.body;
    
    if (!imageUrl) {
      return res.status(400).json({ success: false, error: '请提供图片URL' });
    }
    
    // 模拟API处理延迟
    await new Promise(resolve => setTimeout(resolve, 2500));
    
    // 根据增强类型返回不同的处理结果
    let enhancedImageUrl;
    switch (type) {
      case 'upscale':
        enhancedImageUrl = `https://picsum.photos/800/800?random=${Date.now()}`;
        break;
      case 'denoise':
        enhancedImageUrl = `https://picsum.photos/400/400?random=${Date.now()}&blur=1`;
        break;
      case 'colorize':
        enhancedImageUrl = `https://picsum.photos/400/400?random=${Date.now()}`;
        break;
      default:
        enhancedImageUrl = `https://picsum.photos/400/400?random=${Date.now()}`;
    }
    
    res.status(200).json({
      success: true,
      imageUrl: enhancedImageUrl
    });
  } catch (error) {
    console.error('图片增强错误:', error);
    res.status(500).json({
      success: false,
      error: '图片增强时发生错误'
    });
  }
}



