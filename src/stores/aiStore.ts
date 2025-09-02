import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { ChatMessage, AIGenerateRequest } from '@/types';

interface AIStore {
  // 对话状态
  messages: ChatMessage[];
  isTyping: boolean;
  isGenerating: boolean;
  
  // 对话框状态
  isOpen: boolean;
  width: number;
  height: number;
  
  // 对话操作
  addMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  clearMessages: () => void;
  setTyping: (isTyping: boolean) => void;
  setGenerating: (isGenerating: boolean) => void;
  
  // 对话框操作
  togglePanel: () => void;
  setOpen: (isOpen: boolean) => void;
  resizePanel: (width: number, height: number) => void;
  
  // AI功能
  generateImage: (request: AIGenerateRequest) => Promise<string | null>;
  removeBackground: (imageUrl: string) => Promise<string | null>;
  enhanceImage: (imageUrl: string, type: string) => Promise<string | null>;
}

export const useAIStore = create<AIStore>()(
  devtools(
    (set, get) => ({
      // 初始状态
      messages: [
        {
          id: 'welcome',
          type: 'assistant',
          content: '你好！我是AI助手，可以帮你生成图像、去除背景、增强图片等。有什么需要帮助的吗？',
          timestamp: new Date(),
        }
      ],
      isTyping: false,
      isGenerating: false,
      isOpen: false,
      width: 400,
      height: 600,
      
      addMessage: (message) => {
        const newMessage: ChatMessage = {
          ...message,
          id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          timestamp: new Date(),
        };
        set(state => ({
          messages: [...state.messages, newMessage]
        }));
      },
      
      clearMessages: () => set({ messages: [] }),
      setTyping: (isTyping) => set({ isTyping }),
      setGenerating: (isGenerating) => set({ isGenerating }),
      
      togglePanel: () => set(state => ({ isOpen: !state.isOpen })),
      setOpen: (isOpen) => set({ isOpen }),
      resizePanel: (width, height) => set({ width, height }),
      
      generateImage: async (request: AIGenerateRequest) => {
        set({ isGenerating: true });
        
        try {
          const response = await fetch('/api/ai/generate', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(request),
          });
          
          const result = await response.json();
          
          if (result.success && result.imageUrl) {
            // 添加生成的图片到对话
            get().addMessage({
              type: 'assistant',
              content: '图片生成完成！',
              imageUrl: result.imageUrl,
            });
            return result.imageUrl;
          } else {
            get().addMessage({
              type: 'assistant',
              content: `生成失败: ${result.error || '未知错误'}`,
            });
            return null;
          }
        } catch (error) {
          console.error('生成图片失败:', error);
          get().addMessage({
            type: 'assistant',
            content: '生成图片时发生错误，请稍后重试。',
          });
          return null;
        } finally {
          set({ isGenerating: false });
        }
      },
      
      removeBackground: async (imageUrl: string) => {
        set({ isGenerating: true });
        
        try {
          const response = await fetch('/api/ai/remove-background', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ imageUrl }),
          });
          
          const result = await response.json();
          
          if (result.success && result.imageUrl) {
            get().addMessage({
              type: 'assistant',
              content: '背景移除完成！',
              imageUrl: result.imageUrl,
            });
            return result.imageUrl;
          } else {
            get().addMessage({
              type: 'assistant',
              content: `背景移除失败: ${result.error || '未知错误'}`,
            });
            return null;
          }
        } catch (error) {
          console.error('背景移除失败:', error);
          get().addMessage({
            type: 'assistant',
            content: '背景移除时发生错误，请稍后重试。',
          });
          return null;
        } finally {
          set({ isGenerating: false });
        }
      },
      
      enhanceImage: async (imageUrl: string, type: string) => {
        set({ isGenerating: true });
        
        try {
          const response = await fetch('/api/ai/enhance', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ imageUrl, type }),
          });
          
          const result = await response.json();
          
          if (result.success && result.imageUrl) {
            get().addMessage({
              type: 'assistant',
              content: '图片增强完成！',
              imageUrl: result.imageUrl,
            });
            return result.imageUrl;
          } else {
            get().addMessage({
              type: 'assistant',
              content: `图片增强失败: ${result.error || '未知错误'}`,
            });
            return null;
          }
        } catch (error) {
          console.error('图片增强失败:', error);
          get().addMessage({
            type: 'assistant',
            content: '图片增强时发生错误，请稍后重试。',
          });
          return null;
        } finally {
          set({ isGenerating: false });
        }
      },
    }),
    { name: 'ai-store' }
  )
);

