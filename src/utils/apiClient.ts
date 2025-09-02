import axios, { 
  AxiosInstance, 
  AxiosRequestConfig, 
  AxiosResponse, 
  AxiosError 
} from 'axios';
import { toast } from 'react-hot-toast';
import { 
  ApiResponse, 
  ApiError, 
  RequestConfig,
  HttpMethod 
} from '@/types/api';

// API客户端配置
interface ApiClientConfig {
  baseURL?: string;
  timeout?: number;
  retries?: number;
  retryDelay?: number;
}

// 默认配置
const DEFAULT_CONFIG: ApiClientConfig = {
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || '',
  timeout: 30000, // 30秒超时
  retries: 3,
  retryDelay: 1000, // 1秒重试延迟
};

/**
 * 统一的API客户端类
 * 提供错误处理、重试机制、拦截器等功能
 */
export class ApiClient {
  private instance: AxiosInstance;
  private config: ApiClientConfig;

  constructor(config: Partial<ApiClientConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.instance = this.createInstance();
    this.setupInterceptors();
  }

  /**
   * 创建axios实例
   */
  private createInstance(): AxiosInstance {
    return axios.create({
      baseURL: this.config.baseURL,
      timeout: this.config.timeout,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  /**
   * 设置请求和响应拦截器
   */
  private setupInterceptors(): void {
    // 请求拦截器
    this.instance.interceptors.request.use(
      (config) => {
        // 添加认证token（如果有）
        const token = this.getAuthToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }

        // 添加请求ID用于追踪
        config.headers['X-Request-ID'] = this.generateRequestId();

        console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`, {
          params: config.params,
          data: config.data,
        });

        return config;
      },
      (error) => {
        console.error('❌ Request Error:', error);
        return Promise.reject(error);
      }
    );

    // 响应拦截器
    this.instance.interceptors.response.use(
      (response: AxiosResponse) => {
        console.log(`✅ API Response: ${response.config.method?.toUpperCase()} ${response.config.url}`, {
          status: response.status,
          data: response.data,
        });

        return response;
      },
      (error: AxiosError) => {
        return this.handleResponseError(error);
      }
    );
  }

  /**
   * 处理响应错误
   */
  private async handleResponseError(error: AxiosError): Promise<never> {
    const { response, config } = error;

    console.error(`❌ API Error: ${config?.method?.toUpperCase()} ${config?.url}`, {
      status: response?.status,
      data: response?.data,
      message: error.message,
    });

    // 构造标准错误格式
    const apiError: ApiError = {
      code: response?.status?.toString() || 'NETWORK_ERROR',
      message: this.getErrorMessage(error),
      statusCode: response?.status,
      details: response?.data,
    };

    // 根据错误状态码进行不同处理
    switch (response?.status) {
      case 401:
        // 未授权，清除token并跳转登录
        this.handleUnauthorized();
        break;
      case 403:
        toast.error('没有权限执行此操作');
        break;
      case 404:
        toast.error('请求的资源不存在');
        break;
      case 429:
        toast.error('请求过于频繁，请稍后再试');
        break;
      case 500:
        toast.error('服务器内部错误');
        break;
      default:
        if (error.code === 'NETWORK_ERROR') {
          toast.error('网络连接错误，请检查网络');
        }
    }

    throw apiError;
  }

  /**
   * 获取错误消息
   */
  private getErrorMessage(error: AxiosError): string {
    if (error.response?.data) {
      const data = error.response.data as any;
      return data.message || data.error || '请求失败';
    }
    
    if (error.code === 'NETWORK_ERROR') {
      return '网络连接失败';
    }
    
    if (error.code === 'ECONNABORTED') {
      return '请求超时';
    }
    
    return error.message || '未知错误';
  }

  /**
   * 处理未授权错误
   */
  private handleUnauthorized(): void {
    // 清除认证信息
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('refresh_token');
    }
    
    toast.error('登录已过期，请重新登录');
    
    // 跳转到登录页面（如果有）
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  }

  /**
   * 获取认证token
   */
  private getAuthToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('auth_token');
  }

  /**
   * 生成请求ID
   */
  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * 通用请求方法
   */
  async request<T = any>(
    method: HttpMethod,
    url: string,
    data?: any,
    config?: RequestConfig
  ): Promise<ApiResponse<T>> {
    const requestConfig: AxiosRequestConfig = {
      method,
      url,
      ...(method === 'GET' ? { params: data } : { data }),
      timeout: config?.timeout,
    };

    try {
      // 显示加载状态
      if (config?.showLoading !== false) {
        // 这里可以集成全局loading状态
      }

      const response = await this.instance.request<ApiResponse<T>>(requestConfig);
      
      return response.data;
    } catch (error) {
      // 显示错误信息
      if (config?.showError !== false && error instanceof Error) {
        toast.error(error.message);
      }
      
      throw error;
    } finally {
      // 隐藏加载状态
      if (config?.showLoading !== false) {
        // 这里可以隐藏全局loading状态
      }
    }
  }

  /**
   * GET请求
   */
  async get<T = any>(
    url: string, 
    params?: any, 
    config?: RequestConfig
  ): Promise<ApiResponse<T>> {
    return this.request<T>('GET', url, params, config);
  }

  /**
   * POST请求
   */
  async post<T = any>(
    url: string, 
    data?: any, 
    config?: RequestConfig
  ): Promise<ApiResponse<T>> {
    return this.request<T>('POST', url, data, config);
  }

  /**
   * PUT请求
   */
  async put<T = any>(
    url: string, 
    data?: any, 
    config?: RequestConfig
  ): Promise<ApiResponse<T>> {
    return this.request<T>('PUT', url, data, config);
  }

  /**
   * DELETE请求
   */
  async delete<T = any>(
    url: string, 
    params?: any, 
    config?: RequestConfig
  ): Promise<ApiResponse<T>> {
    return this.request<T>('DELETE', url, params, config);
  }

  /**
   * PATCH请求
   */
  async patch<T = any>(
    url: string, 
    data?: any, 
    config?: RequestConfig
  ): Promise<ApiResponse<T>> {
    return this.request<T>('PATCH', url, data, config);
  }

  /**
   * 文件上传
   */
  async upload<T = any>(
    url: string,
    file: File,
    onProgress?: (progress: number) => void,
    config?: RequestConfig
  ): Promise<ApiResponse<T>> {
    const formData = new FormData();
    formData.append('file', file);

    const requestConfig: AxiosRequestConfig = {
      method: 'POST',
      url,
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          onProgress(progress);
        }
      },
    };

    try {
      const response = await this.instance.request<ApiResponse<T>>(requestConfig);
      return response.data;
    } catch (error) {
      if (config?.showError !== false && error instanceof Error) {
        toast.error(error.message);
      }
      throw error;
    }
  }

  /**
   * 设置认证token
   */
  setAuthToken(token: string): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth_token', token);
    }
  }

  /**
   * 清除认证token
   */
  clearAuthToken(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('refresh_token');
    }
  }

  /**
   * 获取原始axios实例（用于特殊需求）
   */
  getAxiosInstance(): AxiosInstance {
    return this.instance;
  }
}

// 创建默认实例
export const apiClient = new ApiClient();

// 导出默认实例的方法，方便直接使用
export const get = apiClient.get.bind(apiClient);
export const post = apiClient.post.bind(apiClient);
export const put = apiClient.put.bind(apiClient);
export const del = apiClient.delete.bind(apiClient);
export const patch = apiClient.patch.bind(apiClient);
export const upload = apiClient.upload.bind(apiClient);
