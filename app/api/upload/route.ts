import { NextRequest } from 'next/server';
import { respErr, respData } from '@/lib/resp';
import { uploadToStorage } from '@/lib/storage';
import { getUserUuid } from '@/services/user';

export async function POST(req: NextRequest) {
  try {
    // 1. 验证用户认证
    const userUuid = await getUserUuid();
    if (!userUuid) {
      return respErr('请先登录', 401);
    }

    // 2. 获取上传的文件
    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return respErr('未找到文件', 400);
    }

    // 3. 验证文件类型
    if (!file.type.startsWith('image/')) {
      return respErr('只支持图片文件', 400);
    }

    // 4. 验证文件大小 (限制 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      return respErr('图片大小不能超过 10MB', 400);
    }

    // 5. 生成文件名
    const fileExtension = file.name.split('.').pop() || 'jpg';
    const fileName = `uploads/${userUuid}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExtension}`;

    // 6. 转换 File 到 Buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // 7. 上传到存储服务
    const uploadResult = await uploadToStorage(fileName, buffer, file.type);

    if (!uploadResult.success) {
      throw new Error(uploadResult.error || '上传失败');
    }

    console.log(`用户 ${userUuid} 上传图片成功: ${fileName}`);

    // 8. 返回上传结果
    return respData({
      url: uploadResult.url,
      fileName: fileName,
      fileSize: file.size,
      contentType: file.type
    });

  } catch (error) {
    console.error('图片上传失败:', error);
    
    if (error instanceof Error) {
      return respErr(error.message, 500);
    }
    
    return respErr('上传失败，请稍后重试', 500);
  }
}