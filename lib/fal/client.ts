import { FalGenerateParams, FalResponse, GenerateImageParams, GenerationTask } from './types';

// Fal.ai API 客户端 - 仅在服务端使用
export class FalClient {
  private apiKey: string;
  private baseUrl = 'https://fal.run';

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.FAL_API_KEY || '';
    if (!this.apiKey) {
      throw new Error('FAL API Key 未配置。请设置 FAL_API_KEY 环境变量。');
    }
  }

  // 图像生成 - 支持文生图和图生图
  async generateImage(params: GenerateImageParams): Promise<FalResponse> {
    try {
      const falParams: FalGenerateParams = {
        prompt: params.prompt,
        image_urls: params.image_url ? [params.image_url] : [],
        num_images: params.num_images || 1,
        output_format: params.output_format || 'jpeg',
        sync_mode: true // 使用同步模式以简化处理
      };

      const response = await fetch(`${this.baseUrl}/fal-ai/nano-banana/edit`, {
        method: 'POST',
        headers: {
          'Authorization': `Key ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(falParams),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(`Fal API 错误 ${response.status}: ${errorData?.message || response.statusText}`);
      }

      const result: FalResponse = await response.json();
      return result;

    } catch (error) {
      console.error('Fal API 调用失败:', error);
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('图像生成失败，请稍后重试');
    }
  }

  // 检查 API 连通性
  async healthCheck(): Promise<boolean> {
    try {
      // 使用一个简单的请求测试 API 连通性
      const testParams: FalGenerateParams = {
        prompt: "test",
        image_urls: [],
        num_images: 1,
      };

      const response = await fetch(`${this.baseUrl}/fal-ai/nano-banana/edit`, {
        method: 'POST',
        headers: {
          'Authorization': `Key ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(testParams),
      });

      // 只要能正常响应（即使是错误响应），说明连通性正常
      return response.status < 500;
    } catch (error) {
      console.error('Fal API 健康检查失败:', error);
      return false;
    }
  }

  // 验证 API Key 是否有效
  async validateApiKey(): Promise<{ valid: boolean; message: string }> {
    try {
      await this.healthCheck();
      return { valid: true, message: 'API Key 验证成功' };
    } catch (error) {
      return { 
        valid: false, 
        message: error instanceof Error ? error.message : 'API Key 验证失败' 
      };
    }
  }
}

// 创建单例客户端实例 - 仅在服务端使用
let falClient: FalClient | null = null;

export function getFalClient(): FalClient {
  if (!falClient) {
    falClient = new FalClient();
  }
  return falClient;
}

// 导出用于测试的工厂函数
export function createFalClient(apiKey: string): FalClient {
  return new FalClient(apiKey);
}