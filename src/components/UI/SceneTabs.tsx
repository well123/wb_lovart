import { useState } from 'react';
import { useCanvasStore } from '@/stores/canvasStore';
import { useAIStore } from '@/stores/aiStore';

export type SceneType = 'general' | 'amazon' | 'ebay' | 'social' | 'product';

interface Scene {
  id: SceneType;
  name: string;
  description: string;
  mcpActions: string[]; // MCP工具链
}

const scenes: Scene[] = [
  {
    id: 'general',
    name: '通用编辑',
    description: '基础图像编辑功能',
    mcpActions: []
  },
  {
    id: 'amazon',
    name: 'Amazon作图',
    description: '生成Amazon商品主图、详情图等',
    mcpActions: ['generate_amazon_main_image', 'create_amazon_lifestyle', 'optimize_amazon_seo']
  },
  {
    id: 'ebay',
    name: 'eBay作图',
    description: '生成eBay商品图片和模板',
    mcpActions: ['generate_ebay_template', 'create_ebay_gallery', 'optimize_ebay_listing']
  },
  {
    id: 'social',
    name: '社交媒体',
    description: '创建社交媒体内容图片',
    mcpActions: ['create_instagram_post', 'generate_facebook_ad', 'design_twitter_banner']
  },
  {
    id: 'product',
    name: '产品展示',
    description: '专业产品摄影和展示',
    mcpActions: ['remove_background', 'add_shadow_reflection', 'create_product_mockup']
  }
];

export default function SceneTabs() {
  const [activeScene, setActiveScene] = useState<SceneType>('general');
  const { addLayer } = useCanvasStore();
  const { addMessage, setOpen: setAIOpen } = useAIStore();

  const handleSceneClick = async (scene: Scene) => {
    setActiveScene(scene.id);
    
    if (scene.id === 'general') {
      return; // 通用编辑不执行特殊操作
    }

    // 执行场景相关的MCP工具链
    try {
      // 打开AI面板并发送场景提示
      setAIOpen(true);
      addMessage({
        type: 'user',
        content: `请帮我开始${scene.name}工作流程。${scene.description}`
      });

      // 这里可以调用相应的MCP工具
      console.log(`执行${scene.name}工具链:`, scene.mcpActions);
      
      // 模拟执行MCP工具（实际应该调用真实的MCP接口）
      for (const action of scene.mcpActions) {
        console.log(`执行MCP工具: ${action}`);
        // await executeMCPTool(action);
      }
      
    } catch (error) {
      console.error('执行场景工具链失败:', error);
    }
  };

  return (
    <div className="bg-white/95 backdrop-blur-sm rounded-xl shadow-lg border border-gray-200 px-4 py-2">
      <div className="flex items-center space-x-4">
        {scenes.map((scene) => (
          <button
            key={scene.id}
            onClick={() => handleSceneClick(scene)}
            className={`px-3 py-1 text-sm font-medium rounded-lg transition-colors ${
              activeScene === scene.id
                ? 'text-blue-600 bg-blue-50'
                : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'
            }`}
            title={scene.description}
          >
            {scene.name}
          </button>
        ))}
      </div>
    </div>
  );
}
