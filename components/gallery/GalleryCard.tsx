"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Heart, 
  Copy, 
  Sparkles, 
  Eye,
  Download,
  Maximize2
} from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";
import { Dialog, DialogContent } from "@/components/ui/dialog";

interface GalleryItem {
  id: string;
  title: string;
  prompt: string;
  image_url: string;
  category: string;
  likes: number;
  parameters: {
    num_images: number;
    output_format: string;
  };
}

interface GalleryCardProps {
  item: GalleryItem;
  onTryIt?: (prompt: string) => void;
  onLike?: (id: string) => void;
}

export default function GalleryCard({ item, onTryIt, onLike }: GalleryCardProps) {
  const [isLiked, setIsLiked] = useState(false);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const handleLike = () => {
    setIsLiked(!isLiked);
    onLike?.(item.id);
    toast.success(isLiked ? '已取消喜欢' : '已添加到喜欢');
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(item.prompt);
      toast.success('提示词已复制');
    } catch (error) {
      toast.error('复制失败');
    }
  };

  const handleTryIt = () => {
    if (onTryIt) {
      onTryIt(item.prompt);
      toast.success('提示词已应用到编辑器');
    }
  };

  const handleDownload = async () => {
    try {
      const response = await fetch(item.image_url);
      const blob = await response.blob();
      
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `nanobanana-${item.id}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast.success('图片下载成功');
    } catch (error) {
      toast.error('下载失败');
    }
  };

  return (
    <>
      <Card className="group overflow-hidden transition-all duration-300 hover:shadow-xl hover:shadow-primary/10 hover:-translate-y-1">
        <div className="relative aspect-square overflow-hidden">
          {/* 图片 */}
          <div className="relative w-full h-full bg-muted">
            <Image
              src={item.image_url}
              alt={item.title}
              fill
              className={`object-cover transition-all duration-500 group-hover:scale-110 ${
                imageLoaded ? 'opacity-100' : 'opacity-0'
              }`}
              onLoad={() => setImageLoaded(true)}
            />
            
            {/* 加载动画 */}
            {!imageLoaded && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" />
              </div>
            )}

            {/* 悬停遮罩层 */}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300" />

            {/* 分类标签 */}
            <Badge 
              variant="secondary" 
              className="absolute top-3 left-3 bg-background/90 backdrop-blur text-xs font-medium"
            >
              {item.category}
            </Badge>

            {/* 点赞数 */}
            <div className="absolute top-3 right-3 flex items-center gap-1 bg-background/90 backdrop-blur rounded-full px-2 py-1">
              <Heart className={`h-3 w-3 ${isLiked ? 'fill-red-500 text-red-500' : 'text-muted-foreground'}`} />
              <span className="text-xs font-medium">{item.likes}</span>
            </div>

            {/* 悬停时的操作按钮 */}
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
              <div className="flex items-center gap-2">
                <Button 
                  size="sm" 
                  variant="secondary"
                  className="bg-background/95 backdrop-blur hover:bg-primary hover:text-primary-foreground"
                  onClick={() => setIsImageModalOpen(true)}
                >
                  <Maximize2 className="h-3 w-3 mr-1" />
                  查看
                </Button>
                
                <Button 
                  size="sm" 
                  variant="secondary"
                  className="bg-background/95 backdrop-blur hover:bg-primary hover:text-primary-foreground"
                  onClick={handleDownload}
                >
                  <Download className="h-3 w-3 mr-1" />
                  下载
                </Button>
              </div>
            </div>
          </div>

          <CardContent className="p-4 space-y-3">
            {/* 标题 */}
            <h3 className="font-semibold text-sm line-clamp-1 group-hover:text-primary transition-colors">
              {item.title}
            </h3>

            {/* 提示词预览 */}
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                {item.prompt}
              </p>
              
              {/* 操作按钮组 */}
              <div className="flex items-center gap-1">
                <Button 
                  size="sm" 
                  onClick={handleCopyPrompt}
                  variant="outline"
                  className="h-7 px-2 text-xs flex-1"
                >
                  <Copy className="h-3 w-3 mr-1" />
                  复制
                </Button>
                
                {onTryIt && (
                  <Button 
                    size="sm" 
                    onClick={handleTryIt}
                    className="h-7 px-2 text-xs flex-1 bg-gradient-to-r from-primary to-purple-600"
                  >
                    <Sparkles className="h-3 w-3 mr-1" />
                    Try it
                  </Button>
                )}
                
                <Button 
                  size="sm" 
                  variant="ghost"
                  onClick={handleLike}
                  className="h-7 w-7 p-0"
                >
                  <Heart className={`h-3 w-3 ${isLiked ? 'fill-red-500 text-red-500' : ''}`} />
                </Button>
              </div>
            </div>

            {/* 技术参数 */}
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Eye className="h-3 w-3" />
                {item.parameters.output_format.toUpperCase()}
              </span>
              
              <span>{item.parameters.num_images} 张</span>
            </div>
          </CardContent>
        </div>
      </Card>

      {/* 大图预览模态框 */}
      <Dialog open={isImageModalOpen} onOpenChange={setIsImageModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
          <div className="space-y-4">
            <div className="relative aspect-square">
              <Image
                src={item.image_url}
                alt={item.title}
                fill
                className="object-contain"
              />
            </div>
            
            <div className="space-y-3">
              <h2 className="font-semibold text-lg">{item.title}</h2>
              <div className="bg-muted rounded-lg p-3">
                <p className="text-sm font-medium mb-1">提示词：</p>
                <p className="text-sm text-muted-foreground">{item.prompt}</p>
              </div>
              
              <div className="flex gap-2">
                <Button onClick={handleCopyPrompt} variant="outline" className="flex-1">
                  <Copy className="h-4 w-4 mr-2" />
                  复制提示词
                </Button>
                {onTryIt && (
                  <Button onClick={handleTryIt} className="flex-1">
                    <Sparkles className="h-4 w-4 mr-2" />
                    Try it
                  </Button>
                )}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}