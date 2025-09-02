import { useState, useRef, useEffect } from 'react';
import { 
  PaperAirplaneIcon,
  XMarkIcon,
  PhotoIcon,
  SparklesIcon,
  AdjustmentsHorizontalIcon,
} from '@heroicons/react/24/outline';
import { useAIStore } from '@/stores/aiStore';
import { useCanvasStore } from '@/stores/canvasStore';
import Button from '@/components/UI/Button';
import LoadingSpinner from '@/components/UI/LoadingSpinner';

export default function AIPanel() {
  const [input, setInput] = useState('');
  const [isResizing, setIsResizing] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  const { 
    messages, 
    isTyping, 
    isGenerating, 
    isOpen,
    width,
    height,
    addMessage, 
    setOpen, 
    resizePanel,
    generateImage,
    removeBackground,
  } = useAIStore();
  
  const { addLayer } = useCanvasStore();
  
  useEffect(() => {
    scrollToBottom();
  }, [messages]);
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  
  const handleSendMessage = async () => {
    if (!input.trim() || isGenerating) return;
    
    const userMessage = input.trim();
    setInput('');
    
    // 添加用户消息
    addMessage({
      type: 'user',
      content: userMessage,
    });
    
    // 检测用户意图并执行相应操作
    if (userMessage.includes('生成') || userMessage.includes('画') || userMessage.includes('创建')) {
      handleGenerateImage(userMessage);
    } else if (userMessage.includes('去背景') || userMessage.includes('抠图')) {
      handleRemoveBackground();
    } else {
      // 普通对话回复
      setTimeout(() => {
        addMessage({
          type: 'assistant',
          content: getAIResponse(userMessage),
        });
      }, 1000);
    }
  };
  
  const handleGenerateImage = async (prompt: string) => {
    const imageUrl = await generateImage({ prompt });
    if (imageUrl) {
      // 将生成的图片添加到画布
      const newLayer = {
        id: `ai_image_${Date.now()}`,
        type: 'image' as const,
        name: 'AI生成图片',
        visible: true,
        locked: false,
        opacity: 1,
        blendMode: 'normal' as const,
        data: { src: imageUrl, x: 100, y: 100, width: 512, height: 512 },
      };
      addLayer(newLayer);
    }
  };
  
  const handleRemoveBackground = async () => {
    // 这里应该获取当前选中的图片
    addMessage({
      type: 'assistant',
      content: '请先选择一张图片，然后我可以帮你去除背景。',
    });
  };
  
  const getAIResponse = (message: string): string => {
    const responses = [
      '我理解了，让我来帮你处理这个图像编辑任务。',
      '好的，我可以协助你完成这个操作。你还需要其他帮助吗？',
      '这是一个很好的想法！我来为你实现它。',
      '让我来分析一下你的需求，然后为你提供最佳解决方案。',
      '我已经收到你的请求，正在为你处理中...',
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  };
  
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };
  
  if (!isOpen) return null;
  
  return (
    <div 
      className="bg-white/95 backdrop-blur-sm rounded-xl shadow-lg border border-gray-200 flex flex-col slide-up"
      style={{ width: Math.max(width, 400), height: Math.max(height, 500) }}
    >
      {/* 头部 */}
      <div className="flex items-center justify-between p-2 border-b border-gray-200">
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 bg-gradient-to-br from-purple-500 to-blue-600 rounded-full flex items-center justify-center">
            <SparklesIcon className="w-3 h-3 text-white" />
          </div>
          <div>
            <h3 className="text-xs font-medium text-gray-800">AI助手</h3>
            <div className="text-xs text-gray-500">
              {isGenerating ? '生成中...' : '在线'}
            </div>
          </div>
        </div>
        
        <button
          onClick={() => setOpen(false)}
          className="p-1 hover:bg-gray-200 rounded"
        >
          <XMarkIcon className="w-4 h-4" />
        </button>
      </div>
      
      {/* 快捷操作 */}
      <div className="p-3 border-b border-gray-100">
        <div className="grid grid-cols-3 gap-2">
          <button 
            onClick={() => setInput('帮我生成一张风景画')}
            className="flex flex-col items-center p-2 text-xs bg-gradient-to-br from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 rounded-lg transition-colors hover-scale"
          >
            <PhotoIcon className="w-4 h-4 mb-1 text-blue-600" />
            生成图片
          </button>
          <button 
            onClick={() => setInput('帮我去除背景')}
            className="flex flex-col items-center p-2 text-xs bg-gradient-to-br from-green-50 to-green-100 hover:from-green-100 hover:to-green-200 rounded-lg transition-colors hover-scale"
          >
            <SparklesIcon className="w-4 h-4 mb-1 text-green-600" />
            去背景
          </button>
          <button 
            onClick={() => setInput('帮我调整图片色彩')}
            className="flex flex-col items-center p-2 text-xs bg-gradient-to-br from-purple-50 to-purple-100 hover:from-purple-100 hover:to-purple-200 rounded-lg transition-colors hover-scale"
          >
            <AdjustmentsHorizontalIcon className="w-4 h-4 mb-1 text-purple-600" />
            调色
          </button>
        </div>
      </div>
      
      {/* 消息列表 */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={message.type === 'user' ? 'message-user' : 'message-assistant'}>
              <p className="text-sm">{message.content}</p>
              {message.imageUrl && (
                <div className="mt-2">
                  <img
                    src={message.imageUrl}
                    alt="AI生成的图片"
                    className="max-w-full h-auto rounded-lg"
                  />
                </div>
              )}
              <div className="text-xs opacity-70 mt-1">
                {message.timestamp.toLocaleTimeString([], { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}
              </div>
            </div>
          </div>
        ))}
        
        {isGenerating && (
          <div className="flex justify-start">
            <div className="message-assistant">
              <LoadingSpinner size="sm" />
              <p className="text-sm ml-2">正在生成中...</p>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>
      
      {/* 输入区域 */}
      <div className="p-3 border-t border-gray-200">
        <div className="flex space-x-2">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="描述你想要的图片或编辑操作..."
            className="flex-1 resize-none border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            rows={2}
            disabled={isGenerating}
          />
          <Button
            onClick={handleSendMessage}
            disabled={!input.trim() || isGenerating}
            className="self-end p-2"
          >
            <PaperAirplaneIcon className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}



