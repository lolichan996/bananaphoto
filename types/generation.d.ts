// 图片生成记录类型定义
export interface Generation {
  id: string;
  user_uuid: string;
  prompt: string;
  negative_prompt?: string;
  reference_image_url?: string;
  result_image_urls: string[];
  mode: 'text2img' | 'img2img';
  parameters: GenerationParameters;
  created_at: string;
  completed_at?: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  error_message?: string;
  credits_used: number;
}

// 生成参数类型
export interface GenerationParameters {
  num_images: number;
  output_format: 'jpeg' | 'png';
  width?: number;
  height?: number;
  guidance_scale?: number;
  num_inference_steps?: number;
}

// Gallery 示例项目类型
export interface GalleryItem {
  id: string;
  title: string;
  prompt: string;
  negative_prompt?: string;
  image_url: string;
  category: string;
  parameters: GenerationParameters;
  likes: number;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

// Gallery 分类类型
export interface GalleryCategory {
  id: string;
  name: string;
  display_name: string;
  description?: string;
  sort_order: number;
  is_active: boolean;
}

// 用户订阅信息扩展
export interface UserSubscription {
  user_uuid: string;
  subscription_tier: 'free' | 'trial' | 'basic' | 'premium' | 'pro';
  daily_limit: number;
  daily_used: number;
  weekly_limit: number;
  weekly_used: number;
  last_daily_reset: string;
  last_weekly_reset: string;
  subscription_expires_at?: string;
  created_at: string;
  updated_at: string;
}

// 额度使用记录
export interface CreditUsage {
  id: string;
  user_uuid: string;
  generation_id?: string;
  credits_used: number;
  operation_type: 'generation' | 'purchase' | 'bonus' | 'refund';
  description: string;
  created_at: string;
}