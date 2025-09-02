import type { NextApiRequest, NextApiResponse } from 'next';
import { AIGenerateRequest, AIGenerateResponse } from '@/types';

// 模拟的AI图片生成API
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<AIGenerateResponse>
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }
  
  try {
    const { prompt, width = 512, height = 512 }: AIGenerateRequest = req.body;
    
    if (!prompt) {
      return res.status(400).json({ success: false, error: '请提供生成提示词' });
    }
    
    // 模拟API处理延迟
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // 使用Picsum作为模拟生成的图片
    // 实际项目中这里应该调用真实的AI API（如OpenAI DALL-E, Stability AI等）
    const imageUrl = `https://picsum.photos/${width}/${height}?random=${Date.now()}`;
    
    res.status(200).json({
      success: true,
      imageUrl
    });
  } catch (error) {
    console.error('AI生成错误:', error);
    res.status(500).json({
      success: false,
      error: '生成图片时发生错误'
    });
  }
}



