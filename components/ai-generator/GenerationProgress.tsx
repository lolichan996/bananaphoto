"use client";

import { Progress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";
import { Loader2, Sparkles, Clock, CheckCircle } from "lucide-react";
import { useEffect, useState } from "react";

interface GenerationProgressProps {
  isGenerating: boolean;
  progress?: number;
  estimatedTime?: number;
  status?: 'idle' | 'uploading' | 'processing' | 'completed' | 'error';
}

export default function GenerationProgress({ 
  isGenerating, 
  progress = 0, 
  estimatedTime = 30,
  status = 'idle'
}: GenerationProgressProps) {
  const [elapsedTime, setElapsedTime] = useState(0);
  const [displayProgress, setDisplayProgress] = useState(0);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isGenerating) {
      setElapsedTime(0);
      interval = setInterval(() => {
        setElapsedTime(prev => prev + 1);
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isGenerating]);

  // 平滑进度条动画
  useEffect(() => {
    if (isGenerating) {
      const targetProgress = Math.min(progress || (elapsedTime / estimatedTime) * 85, 95);
      const interval = setInterval(() => {
        setDisplayProgress(prev => {
          const diff = targetProgress - prev;
          if (Math.abs(diff) < 0.1) {
            clearInterval(interval);
            return targetProgress;
          }
          return prev + diff * 0.1;
        });
      }, 50);

      return () => clearInterval(interval);
    } else {
      setDisplayProgress(0);
    }
  }, [isGenerating, progress, elapsedTime, estimatedTime]);

  const getStatusInfo = () => {
    switch (status) {
      case 'uploading':
        return {
          icon: <Loader2 className="h-5 w-5 animate-spin text-blue-500" />,
          text: '正在上传参考图片...',
          color: 'blue'
        };
      case 'processing':
        return {
          icon: <Sparkles className="h-5 w-5 animate-pulse text-purple-500" />,
          text: 'AI 正在创作中...',
          color: 'purple'
        };
      case 'completed':
        return {
          icon: <CheckCircle className="h-5 w-5 text-green-500" />,
          text: '生成完成！',
          color: 'green'
        };
      case 'error':
        return {
          icon: <div className="h-5 w-5 rounded-full bg-red-500" />,
          text: '生成失败，请重试',
          color: 'red'
        };
      default:
        return {
          icon: <Loader2 className="h-5 w-5 animate-spin text-primary" />,
          text: '准备中...',
          color: 'primary'
        };
    }
  };

  if (!isGenerating && status === 'idle') {
    return null;
  }

  const statusInfo = getStatusInfo();
  const remainingTime = Math.max(0, estimatedTime - elapsedTime);

  return (
    <Card className="p-6 bg-gradient-to-r from-background via-background/95 to-background border-2">
      <div className="space-y-4">
        {/* 状态指示器 */}
        <div className="flex items-center gap-3">
          {statusInfo.icon}
          <div className="flex-1">
            <p className="font-medium text-sm">{statusInfo.text}</p>
            {isGenerating && status === 'processing' && (
              <p className="text-xs text-muted-foreground">
                这可能需要几分钟时间，请耐心等待...
              </p>
            )}
          </div>
          
          {isGenerating && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              <span>
                {elapsedTime > 0 ? `${elapsedTime}s` : '准备中'}
                {remainingTime > 0 && status === 'processing' && (
                  <span> / 预计 {remainingTime}s</span>
                )}
              </span>
            </div>
          )}
        </div>

        {/* 进度条 */}
        {isGenerating && (
          <div className="space-y-2">
            <Progress 
              value={displayProgress} 
              className="h-2 bg-muted"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{Math.round(displayProgress)}% 完成</span>
              {status === 'processing' && (
                <span>正在处理第 {Math.floor(displayProgress / 25) + 1} 个步骤</span>
              )}
            </div>
          </div>
        )}

        {/* 生成过程提示 */}
        {isGenerating && status === 'processing' && (
          <div className="bg-primary/5 border border-primary/20 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <Sparkles className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
              <div className="text-xs space-y-1">
                <p className="font-medium text-primary">AI 创作进行中</p>
                <p className="text-muted-foreground">
                  正在分析您的提示词，生成独特的艺术作品...
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 错误状态 */}
        {status === 'error' && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <div className="h-4 w-4 rounded-full bg-red-500 mt-0.5 flex-shrink-0" />
              <div className="text-xs space-y-1">
                <p className="font-medium text-red-700">生成失败</p>
                <p className="text-red-600">
                  请检查网络连接或稍后重试。如果问题持续，请联系客服。
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}