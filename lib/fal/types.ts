// Fal.ai API 类型定义

export interface FalGenerateParams {
  prompt: string;
  image_urls: string[];
  num_images?: number;
  output_format?: 'jpeg' | 'png';
  sync_mode?: boolean;
}

export interface FalGeneratedImage {
  url: string;
  content_type: string;
  file_name: string;
  file_size: number;
}

export interface FalResponse {
  images: FalGeneratedImage[];
  description?: string;
}

export interface FalErrorResponse {
  error: string;
  message: string;
  status: number;
}

// 内部使用的生成参数
export interface GenerateImageParams {
  prompt: string;
  image_url?: string; // 图生图时的参考图
  num_images?: number;
  output_format?: 'jpeg' | 'png';
}

// 生成任务状态
export interface GenerationTask {
  id: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress?: number;
  result?: FalResponse;
  error?: string;
}

// 本地数据库存储的生成记录
export interface GenerationRecord {
  id: string;
  user_id: string;
  prompt: string;
  image_url?: string;
  result_images: string[];
  mode: 'text2img' | 'img2img';
  parameters: Record<string, any>;
  created_at: string;
  completed_at?: string;
  status: 'pending' | 'completed' | 'failed';
}