import React, { useState } from 'react';
import { toast } from 'react-hot-toast';
import { api } from '@/services';
import { AIGenerateRequest } from '@/types/api';

/**
 * API使用示例组件
 * 演示如何使用统一的API客户端
 */
export const ApiExample: React.FC = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string>('');
  const [uploadProgress, setUploadProgress] = useState(0);

  // AI图片生成示例
  const handleGenerateImage = async () => {
    setIsGenerating(true);
    
    try {
      const request: AIGenerateRequest = {
        prompt: "一只可爱的橙色小猫在阳光下玩耍",
        width: 512,
        height: 512,
      };

      const result = await api.ai.generateImage(request);
      
      if (result.success && result.imageUrl) {
        setGeneratedImage(result.imageUrl);
        toast.success('图片生成成功！');
      } else {
        toast.error('图片生成失败：' + result.error);
      }
    } catch (error) {
      console.error('生成失败:', error);
      toast.error('生成过程中发生错误');
    } finally {
      setIsGenerating(false);
    }
  };

  // 文件上传示例
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadProgress(0);

    try {
      const result = await api.upload.image(
        file,
        (progress) => {
          setUploadProgress(progress);
        }
      );

      if (result.success) {
        toast.success('文件上传成功！');
        console.log('上传的文件URL:', result.url);
      } else {
        toast.error('文件上传失败：' + result.error);
      }
    } catch (error) {
      console.error('上传失败:', error);
      toast.error('上传过程中发生错误');
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  // 图片增强示例
  const handleEnhanceImage = async () => {
    if (!generatedImage) {
      toast.error('请先生成一张图片');
      return;
    }

    try {
      const result = await api.ai.enhanceImage({
        imageUrl: generatedImage,
        type: 'upscale'
      });

      if (result.success && result.imageUrl) {
        setGeneratedImage(result.imageUrl);
        toast.success('图片增强成功！');
      } else {
        toast.error('图片增强失败：' + result.error);
      }
    } catch (error) {
      console.error('增强失败:', error);
      toast.error('增强过程中发生错误');
    }
  };

  // 通用HTTP请求示例
  const handleApiRequest = async () => {
    try {
      // GET请求示例
      const response = await api.http.get('/api/test', {
        param1: 'value1',
        param2: 'value2'
      });
      
      console.log('GET请求结果:', response);
      toast.success('API请求成功！');
    } catch (error) {
      console.error('API请求失败:', error);
      toast.error('API请求失败');
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">API客户端使用示例</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* AI图片生成 */}
        <div className="bg-white p-4 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">AI图片生成</h3>
          <button
            onClick={handleGenerateImage}
            disabled={isGenerating}
            className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white px-4 py-2 rounded mb-4 w-full"
          >
            {isGenerating ? '生成中...' : '生成图片'}
          </button>
          
          {generatedImage && (
            <div className="mb-4">
              <img 
                src={generatedImage} 
                alt="Generated" 
                className="w-full h-48 object-cover rounded"
              />
              <button
                onClick={handleEnhanceImage}
                className="mt-2 bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded text-sm w-full"
              >
                增强图片
              </button>
            </div>
          )}
        </div>

        {/* 文件上传 */}
        <div className="bg-white p-4 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">文件上传</h3>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            disabled={isUploading}
            className="mb-4 w-full"
          />
          
          {isUploading && (
            <div className="mb-4">
              <div className="bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <p className="text-sm text-gray-600 mt-1">
                上传进度: {uploadProgress}%
              </p>
            </div>
          )}
        </div>

        {/* HTTP请求示例 */}
        <div className="bg-white p-4 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">通用API请求</h3>
          <button
            onClick={handleApiRequest}
            className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded w-full"
          >
            发送API请求
          </button>
          <p className="text-sm text-gray-600 mt-2">
            发送GET请求到 /api/test
          </p>
        </div>

        {/* 代码示例 */}
        <div className="bg-white p-4 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">代码示例</h3>
          <pre className="bg-gray-100 p-3 rounded text-xs overflow-x-auto">
{`// AI图片生成
const result = await api.ai.generateImage({
  prompt: "一只可爱的小猫",
  width: 512,
  height: 512
});

// 文件上传
const result = await api.upload.image(
  file,
  (progress) => console.log(progress)
);

// HTTP请求
const response = await api.http.get('/api/data');`}
          </pre>
        </div>
      </div>

      {/* API状态展示 */}
      <div className="mt-8 bg-gray-50 p-4 rounded-lg">
        <h3 className="text-lg font-semibold mb-4">API状态</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-blue-500">
              {isGenerating ? '🔄' : '✅'}
            </div>
            <div className="text-sm">AI生成</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-green-500">
              {isUploading ? '🔄' : '✅'}
            </div>
            <div className="text-sm">文件上传</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-purple-500">✅</div>
            <div className="text-sm">HTTP请求</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-orange-500">✅</div>
            <div className="text-sm">错误处理</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApiExample;
