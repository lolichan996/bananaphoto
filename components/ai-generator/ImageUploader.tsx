"use client";

import { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Upload, X, Image as ImageIcon, Loader2 } from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";

interface ImageUploaderProps {
  onImageSelect: (imageUrl: string | null) => void;
  disabled?: boolean;
  currentImage?: string | null;
}

export default function ImageUploader({ 
  onImageSelect, 
  disabled = false,
  currentImage = null 
}: ImageUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 处理文件上传
  const uploadFile = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`上传失败: ${response.statusText}`);
    }

    const result = await response.json();
    if (result.code !== 0) {
      throw new Error(result.message || '上传失败');
    }

    return result.data.url;
  };

  const handleFileSelect = useCallback(async (file: File) => {
    if (disabled) return;

    // 验证文件类型
    if (!file.type.startsWith('image/')) {
      toast.error('请选择图片文件');
      return;
    }

    // 验证文件大小 (限制 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast.error('图片大小不能超过 10MB');
      return;
    }

    setIsUploading(true);

    try {
      const imageUrl = await uploadFile(file);
      onImageSelect(imageUrl);
      toast.success('图片上传成功');
    } catch (error) {
      console.error('Upload error:', error);
      toast.error(error instanceof Error ? error.message : '上传失败，请重试');
    } finally {
      setIsUploading(false);
    }
  }, [disabled, onImageSelect]);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) {
      if (e.type === "dragenter" || e.type === "dragover") {
        setDragActive(true);
      } else if (e.type === "dragleave") {
        setDragActive(false);
      }
    }
  }, [disabled]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  }, [disabled, handleFileSelect]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const handleRemoveImage = () => {
    if (!disabled) {
      onImageSelect(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="space-y-3">
      <Label className="flex items-center gap-2 text-sm font-medium">
        <ImageIcon className="h-4 w-4 text-primary" />
        参考图片 (图生图模式)
      </Label>

      {!currentImage ? (
        <Card
          className={`relative border-2 border-dashed transition-all duration-200 ${
            dragActive 
              ? 'border-primary bg-primary/5' 
              : 'border-muted-foreground/25 hover:border-primary/50'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => !disabled && fileInputRef.current?.click()}
        >
          <div className="flex flex-col items-center justify-center p-8 text-center">
            {isUploading ? (
              <>
                <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
                <p className="text-sm text-muted-foreground">正在上传...</p>
              </>
            ) : (
              <>
                <Upload className="h-10 w-10 text-muted-foreground mb-4" />
                <p className="text-sm font-medium mb-2">
                  点击或拖拽上传参考图片
                </p>
                <p className="text-xs text-muted-foreground">
                  支持 JPG、PNG 格式，最大 10MB
                </p>
              </>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept="image/*"
            onChange={handleFileInput}
            disabled={disabled || isUploading}
          />
        </Card>
      ) : (
        <Card className="relative overflow-hidden">
          <div className="relative aspect-video">
            <Image
              src={currentImage}
              alt="参考图片"
              fill
              className="object-cover"
            />
            
            {!disabled && (
              <Button
                size="sm"
                variant="destructive"
                className="absolute top-2 right-2 h-8 w-8 p-0 shadow-lg"
                onClick={handleRemoveImage}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>

          <div className="p-3 bg-muted/50 backdrop-blur">
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <ImageIcon className="h-3 w-3" />
              图生图模式已激活
            </p>
          </div>
        </Card>
      )}

      <div className="text-xs text-muted-foreground bg-blue-50/50 border border-blue-200/50 rounded-lg p-3">
        <p className="font-medium mb-1">💡 使用提示：</p>
        <ul className="space-y-1 text-xs">
          <li>• 上传参考图后将自动切换到图生图模式</li>
          <li>• 图生图能根据参考图的构图和风格生成新图像</li>
          <li>• 建议使用清晰、构图简洁的参考图</li>
        </ul>
      </div>
    </div>
  );
}