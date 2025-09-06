"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Download, 
  Share, 
  Heart, 
  Copy, 
  Maximize2, 
  Sparkles,
  Clock,
  Palette
} from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";
import { Dialog, DialogContent } from "@/components/ui/dialog";

interface GeneratedImage {
  url: string;
  file_size: number;
  content_type: string;
}

interface GenerationResult {
  images: GeneratedImage[];
  generation_id: string;
  credits_used: number;
  remaining_credits: number;
  prompt: string;
  mode: 'text2img' | 'img2img';
  created_at?: string;
}

interface ResultDisplayProps {
  result: GenerationResult | null;
  onGenerate: () => void;
  onPromptReuse?: (prompt: string) => void;
}

export default function ResultDisplay({ 
  result, 
  onGenerate, 
  onPromptReuse 
}: ResultDisplayProps) {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [likedImages, setLikedImages] = useState<Set<number>>(new Set());

  if (!result) {
    return (
      <Card className="p-8 text-center border-2 border-dashed border-muted-foreground/25">
        <div className="space-y-4">
          <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
            <Sparkles className="h-8 w-8 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-lg mb-2">准备创造奇迹</h3>
            <p className="text-muted-foreground mb-4">
              输入您的创意提示词，让 AI 为您生成独特的艺术作品
            </p>
            <Button onClick={onGenerate} size="lg" className="px-8">
              <Sparkles className="mr-2 h-4 w-4" />
              开始生成
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  const selectedImage = result.images[selectedImageIndex];

  const handleDownload = async (image: GeneratedImage, index: number) => {
    try {
      const response = await fetch(image.url);
      const blob = await response.blob();
      
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `nanobanana-${result.generation_id}-${index + 1}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast.success('图片下载成功');
    } catch (error) {
      toast.error('下载失败，请重试');
    }
  };

  const handleShare = async (image: GeneratedImage) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'NanoBanana AI 生成的艺术作品',
          text: `使用 NanoBanana AI 生成的图片：${result.prompt}`,
          url: image.url
        });
      } catch (error) {
        // 用户取消分享，不显示错误
      }
    } else {
      // 复制链接到剪贴板
      try {
        await navigator.clipboard.writeText(image.url);
        toast.success('图片链接已复制到剪贴板');
      } catch (error) {
        toast.error('分享失败');
      }
    }
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(result.prompt);
      toast.success('提示词已复制');
    } catch (error) {
      toast.error('复制失败');
    }
  };

  const handleLike = (index: number) => {
    setLikedImages(prev => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
    toast.success(likedImages.has(index) ? '已取消喜欢' : '已添加到喜欢');
  };

  const formatFileSize = (bytes: number) => {
    const sizes = ['B', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 B';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className="space-y-6">
      {/* 结果概览 */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h3 className="font-semibold text-lg">生成完成!</h3>
          <p className="text-sm text-muted-foreground">
            生成了 {result.images.length} 张图片，消耗 {result.credits_used} 点额度
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1">
            <Palette className="h-3 w-3" />
            {result.mode === 'text2img' ? '文生图' : '图生图'}
          </Badge>
          
          {result.created_at && (
            <Badge variant="outline" className="gap-1">
              <Clock className="h-3 w-3" />
              刚刚
            </Badge>
          )}
        </div>
      </div>

      {/* 主图展示 */}
      <Card className="overflow-hidden">
        <div className="relative aspect-square bg-muted">
          <Image
            src={selectedImage.url}
            alt={`生成的图片 ${selectedImageIndex + 1}`}
            fill
            className="object-cover cursor-pointer hover:scale-105 transition-transform duration-300"
            onClick={() => setIsImageModalOpen(true)}
          />
          
          {/* 图片操作栏 */}
          <div className="absolute bottom-4 left-4 right-4">
            <div className="bg-background/95 backdrop-blur-sm border rounded-lg p-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => handleDownload(selectedImage, selectedImageIndex)}
                  className="h-8 gap-1"
                >
                  <Download className="h-3 w-3" />
                  下载
                </Button>
                
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => handleShare(selectedImage)}
                  className="h-8 gap-1"
                >
                  <Share className="h-3 w-3" />
                  分享
                </Button>
                
                <Button 
                  size="sm" 
                  variant={likedImages.has(selectedImageIndex) ? "default" : "outline"}
                  onClick={() => handleLike(selectedImageIndex)}
                  className="h-8 gap-1"
                >
                  <Heart className={`h-3 w-3 ${likedImages.has(selectedImageIndex) ? 'fill-current' : ''}`} />
                  {likedImages.has(selectedImageIndex) ? '已喜欢' : '喜欢'}
                </Button>
              </div>
              
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => setIsImageModalOpen(true)}
                className="h-8 gap-1"
              >
                <Maximize2 className="h-3 w-3" />
                查看大图
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* 多图缩略图 */}
      {result.images.length > 1 && (
        <div className="grid grid-cols-4 gap-2">
          {result.images.map((image, index) => (
            <Card 
              key={index}
              className={`overflow-hidden cursor-pointer transition-all duration-200 ${
                index === selectedImageIndex 
                  ? 'ring-2 ring-primary shadow-lg' 
                  : 'hover:shadow-md'
              }`}
              onClick={() => setSelectedImageIndex(index)}
            >
              <div className="relative aspect-square">
                <Image
                  src={image.url}
                  alt={`生成的图片 ${index + 1}`}
                  fill
                  className="object-cover"
                />
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* 提示词和信息 */}
      <Card className="p-4">
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <Label className="text-sm font-medium text-muted-foreground mb-2 block">
                生成提示词:
              </Label>
              <p className="text-sm bg-muted/50 rounded-lg p-3 border">
                {result.prompt}
              </p>
            </div>
            
            <div className="flex flex-col gap-2">
              <Button 
                size="sm" 
                variant="outline"
                onClick={handleCopyPrompt}
                className="gap-1 whitespace-nowrap"
              >
                <Copy className="h-3 w-3" />
                复制
              </Button>
              
              {onPromptReuse && (
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => onPromptReuse(result.prompt)}
                  className="gap-1 whitespace-nowrap"
                >
                  <Sparkles className="h-3 w-3" />
                  再次使用
                </Button>
              )}
            </div>
          </div>

          {/* 图片信息 */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-3 border-t text-xs text-muted-foreground">
            <div>
              <span className="font-medium">图片数量:</span>
              <div>{result.images.length} 张</div>
            </div>
            <div>
              <span className="font-medium">文件大小:</span>
              <div>{formatFileSize(selectedImage.file_size)}</div>
            </div>
            <div>
              <span className="font-medium">消耗额度:</span>
              <div>{result.credits_used} 点</div>
            </div>
            <div>
              <span className="font-medium">剩余额度:</span>
              <div>{result.remaining_credits} 点</div>
            </div>
          </div>
        </div>
      </Card>

      {/* 继续生成按钮 */}
      <div className="flex justify-center">
        <Button onClick={onGenerate} size="lg" className="px-8">
          <Sparkles className="mr-2 h-4 w-4" />
          继续生成更多
        </Button>
      </div>

      {/* 大图预览模态框 */}
      <Dialog open={isImageModalOpen} onOpenChange={setIsImageModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
          <div className="relative aspect-square">
            <Image
              src={selectedImage.url}
              alt={`生成的图片 ${selectedImageIndex + 1}`}
              fill
              className="object-contain"
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}