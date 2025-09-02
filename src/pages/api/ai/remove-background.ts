import type { NextApiRequest, NextApiResponse } from 'next';

// 模拟的背景移除API
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }
  
  try {
    const { imageUrl } = req.body;
    
    if (!imageUrl) {
      return res.status(400).json({ success: false, error: '请提供图片URL' });
    }
    
    // 模拟API处理延迟
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // 实际项目中这里应该调用背景移除服务（如Remove.bg API）
    // 现在返回一个透明背景的示例图片
    const processedImageUrl = `https://picsum.photos/400/400?random=${Date.now()}&grayscale`;
    
    res.status(200).json({
      success: true,
      imageUrl: processedImageUrl
    });
  } catch (error) {
    console.error('背景移除错误:', error);
    res.status(500).json({
      success: false,
      error: '背景移除时发生错误'
    });
  }
}



