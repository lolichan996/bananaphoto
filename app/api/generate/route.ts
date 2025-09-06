import { NextRequest } from 'next/server';
import { respErr, respData } from '@/lib/resp';
import { getFalClient } from '@/lib/fal/client';
import { getUserUuid } from '@/services/user';
import { getUserCredits, deductCredits } from '@/services/credit';
import { v4 as uuidv4 } from 'uuid';
import { GenerateImageParams } from '@/lib/fal/types';

// 生成图像的 API 路由 - 保护 FAL API Key
export async function POST(req: NextRequest) {
  try {
    // 1. 验证用户认证
    const userUuid = await getUserUuid();
    if (!userUuid) {
      return respErr('请先登录', 401);
    }

    // 2. 解析请求参数
    const body = await req.json();
    const { prompt, image_url, num_images = 1 } = body as GenerateImageParams;

    if (!prompt || prompt.trim().length === 0) {
      return respErr('请输入提示词', 400);
    }

    if (prompt.length > 5000) {
      return respErr('提示词长度不能超过5000字符', 400);
    }

    if (num_images < 1 || num_images > 4) {
      return respErr('生成图片数量必须在1-4之间', 400);
    }

    // 3. 检查用户额度
    const credits = await getUserCredits(userUuid);
    if (credits.available < num_images) {
      return respErr(`额度不足，当前可用额度: ${credits.available}，需要: ${num_images}`, 403);
    }

    // 4. 调用 Fal.ai API - API Key 安全地在服务端使用
    const falClient = getFalClient();
    
    const generateParams: GenerateImageParams = {
      prompt: prompt.trim(),
      image_url: image_url || undefined,
      num_images,
      output_format: 'jpeg'
    };

    console.log(`用户 ${userUuid} 开始生成图像，参数:`, generateParams);

    const result = await falClient.generateImage(generateParams);

    if (!result.images || result.images.length === 0) {
      return respErr('图像生成失败，未返回结果', 500);
    }

    // 5. 扣除用户额度
    const actualGeneratedCount = result.images.length;
    await deductCredits(userUuid, actualGeneratedCount, '图像生成');

    // 6. 存储生成记录到数据库 (后续实现)
    const generationRecord = {
      id: uuidv4(),
      user_id: userUuid,
      prompt,
      image_url: image_url || null,
      result_images: result.images.map(img => img.url),
      mode: image_url ? 'img2img' : 'text2img',
      parameters: {
        num_images,
        output_format: 'jpeg'
      },
      created_at: new Date().toISOString(),
      completed_at: new Date().toISOString(),
      status: 'completed'
    };

    console.log(`用户 ${userUuid} 生成完成，生成了 ${actualGeneratedCount} 张图片`);

    // 7. 返回结果（不包含任何敏感信息）
    return respData({
      images: result.images.map(img => ({
        url: img.url,
        file_size: img.file_size,
        content_type: img.content_type
      })),
      generation_id: generationRecord.id,
      credits_used: actualGeneratedCount,
      remaining_credits: credits.available - actualGeneratedCount
    });

  } catch (error) {
    console.error('图像生成失败:', error);
    
    if (error instanceof Error) {
      // 根据错误类型返回相应的错误信息
      if (error.message.includes('API Key')) {
        return respErr('服务配置错误，请联系管理员', 500);
      }
      if (error.message.includes('Fal API')) {
        return respErr('图像生成服务暂时不可用，请稍后重试', 503);
      }
      return respErr(error.message, 500);
    }

    return respErr('图像生成失败，请稍后重试', 500);
  }
}