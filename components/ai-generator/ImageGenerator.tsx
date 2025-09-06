"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { 
  Sparkles, 
  Zap, 
  Image as ImageIcon, 
  Settings, 
  ChevronDown, 
  ChevronUp,
  Crown,
  AlertCircle
} from "lucide-react";
import { toast } from "sonner";
import { useAppContext } from "@/contexts/app";

import PromptInput from "./PromptInput";
import ImageUploader from "./ImageUploader";
import GenerationProgress from "./GenerationProgress";
import ResultDisplay from "./ResultDisplay";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";

interface GenerationResult {
  images: Array<{
    url: string;
    file_size: number;
    content_type: string;
  }>;
  generation_id: string;
  credits_used: number;
  remaining_credits: number;
  prompt: string;
  mode: 'text2img' | 'img2img';
}

interface UserCredits {
  available: number;
  subscription_tier: string;
  daily_limit: number;
  daily_used: number;
}

export default function ImageGenerator() {
  // 基础状态
  const [prompt, setPrompt] = useState("");
  const [referenceImage, setReferenceImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationResult, setGenerationResult] = useState<GenerationResult | null>(null);
  const [userCredits, setUserCredits] = useState<UserCredits | null>(null);
  
  // 高级设置
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(false);
  const [numImages, setNumImages] = useState(1);
  const [outputFormat, setOutputFormat] = useState<'jpeg' | 'png'>('jpeg');

  // 生成进度状态
  const [generationStatus, setGenerationStatus] = useState<'idle' | 'uploading' | 'processing' | 'completed' | 'error'>('idle');
  const [generationProgress, setGenerationProgress] = useState(0);

  const { user, setShowSignModal } = useAppContext();

  // 获取用户额度信息
  useEffect(() => {
    if (user) {
      fetchUserCredits();
    }
  }, [user]);

  const fetchUserCredits = async () => {
    try {
      const response = await fetch('/api/get-user-credits', {
        method: 'POST'
      });
      
      if (response.ok) {
        const result = await response.json();
        if (result.code === 0) {
          setUserCredits(result.data);
        }
      }
    } catch (error) {
      console.error('获取用户额度失败:', error);
    }
  };

  const handleGenerate = async () => {
    // 检查用户登录状态
    if (!user) {
      setShowSignModal(true);
      return;
    }

    // 检查提示词
    if (!prompt.trim()) {
      toast.error('请输入提示词');
      return;
    }

    // 检查额度
    if (userCredits && userCredits.available < numImages) {
      toast.error(`额度不足，需要 ${numImages} 点，当前可用 ${userCredits.available} 点`);
      return;
    }

    setIsGenerating(true);
    setGenerationStatus('processing');
    setGenerationProgress(0);
    setGenerationResult(null);

    try {
      // 模拟进度更新
      const progressInterval = setInterval(() => {
        setGenerationProgress(prev => {
          const newProgress = prev + Math.random() * 15;
          return newProgress > 90 ? 90 : newProgress;
        });
      }, 1000);

      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: prompt.trim(),
          image_url: referenceImage,
          num_images: numImages,
          output_format: outputFormat
        }),
      });

      clearInterval(progressInterval);

      if (!response.ok) {
        if (response.status === 401) {
          setShowSignModal(true);
          return;
        }
        throw new Error(`HTTP ${response.status}`);
      }

      const result = await response.json();
      
      if (result.code !== 0) {
        throw new Error(result.message || '生成失败');
      }

      // 生成成功
      setGenerationProgress(100);
      setGenerationStatus('completed');
      setGenerationResult({
        ...result.data,
        prompt,
        mode: referenceImage ? 'img2img' : 'text2img'
      });

      // 更新用户额度
      await fetchUserCredits();

      toast.success('图片生成成功！');

    } catch (error) {
      console.error('生成失败:', error);
      setGenerationStatus('error');
      
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error('生成失败，请稍后重试');
      }
    } finally {
      setIsGenerating(false);
      // 延迟重置状态
      setTimeout(() => {
        if (!isGenerating) {
          setGenerationStatus('idle');
          setGenerationProgress(0);
        }
      }, 3000);
    }
  };

  const handlePromptReuse = (newPrompt: string) => {
    setPrompt(newPrompt);
    toast.success('提示词已应用');
  };

  const getGenerateButtonText = () => {
    if (isGenerating) {
      return generationStatus === 'uploading' ? '正在上传...' : '生成中...';
    }
    
    if (!user) {
      return '登录后开始生成';
    }

    if (userCredits && userCredits.available < numImages) {
      return '额度不足，请升级';
    }

    return referenceImage ? '开始图生图' : '开始文生图';
  };

  const canGenerate = user && prompt.trim() && !isGenerating && 
                     userCredits && userCredits.available >= numImages;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* 标题区域 */}
      <div className="text-center mb-8 space-y-4">
        <div className="flex items-center justify-center gap-2">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Sparkles className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
            NanoBanana AI
          </h1>
        </div>
        
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          将您的创意转化为令人惊艳的艺术作品，支持文生图和图生图模式
        </p>

        {/* 用户额度显示 */}
        {user && userCredits && (
          <div className="flex items-center justify-center gap-4">
            <Badge variant="outline" className="gap-1 px-3 py-1">
              <Zap className="h-3 w-3" />
              可用额度: {userCredits.available}
            </Badge>
            
            <Badge variant="outline" className="gap-1 px-3 py-1">
              <Crown className="h-3 w-3" />
              {userCredits.subscription_tier === 'free' ? '免费用户' : 
               userCredits.subscription_tier === 'basic' ? '基础会员' :
               userCredits.subscription_tier === 'premium' ? '中级会员' : '高级会员'}
            </Badge>

            {userCredits.daily_limit > 0 && (
              <Badge variant="outline" className="gap-1 px-3 py-1">
                今日: {userCredits.daily_used}/{userCredits.daily_limit}
              </Badge>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* 左侧：输入控制区 */}
        <div className="space-y-6">
          <Card className="p-6">
            {/* 提示词输入 */}
            <PromptInput
              value={prompt}
              onChange={setPrompt}
              disabled={isGenerating}
            />

            <Separator className="my-6" />

            {/* 图片上传 */}
            <ImageUploader
              onImageSelect={setReferenceImage}
              currentImage={referenceImage}
              disabled={isGenerating}
            />

            <Separator className="my-6" />

            {/* 高级设置 */}
            <Collapsible open={showAdvancedSettings} onOpenChange={setShowAdvancedSettings}>
              <CollapsibleTrigger asChild>
                <Button variant="ghost" className="w-full justify-between p-0 h-auto">
                  <div className="flex items-center gap-2">
                    <Settings className="h-4 w-4" />
                    <span className="font-medium">高级设置</span>
                  </div>
                  {showAdvancedSettings ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </Button>
              </CollapsibleTrigger>
              
              <CollapsibleContent className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm">生成数量</Label>
                    <Select 
                      value={numImages.toString()} 
                      onValueChange={(value) => setNumImages(parseInt(value))}
                      disabled={isGenerating}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1 张图片</SelectItem>
                        <SelectItem value="2">2 张图片</SelectItem>
                        <SelectItem value="3">3 张图片</SelectItem>
                        <SelectItem value="4">4 张图片</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm">输出格式</Label>
                    <Select 
                      value={outputFormat} 
                      onValueChange={(value: 'jpeg' | 'png') => setOutputFormat(value)}
                      disabled={isGenerating}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="jpeg">JPEG (较小)</SelectItem>
                        <SelectItem value="png">PNG (高质量)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="text-xs text-muted-foreground bg-muted/50 rounded-lg p-3">
                  <p>💡 <strong>提示:</strong></p>
                  <ul className="mt-1 space-y-1">
                    <li>• 生成多张图片会消耗更多额度</li>
                    <li>• JPEG 格式文件更小，PNG 格式质量更高</li>
                  </ul>
                </div>
              </CollapsibleContent>
            </Collapsible>

            {/* 生成按钮 */}
            <div className="mt-6">
              <Button 
                onClick={handleGenerate}
                disabled={!canGenerate}
                size="lg" 
                className="w-full h-12 text-base font-medium"
              >
                {isGenerating ? (
                  <>
                    <div className="animate-spin mr-2 h-4 w-4 border-2 border-current border-t-transparent rounded-full" />
                    {getGenerateButtonText()}
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    {getGenerateButtonText()}
                    {user && userCredits && (
                      <span className="ml-2 text-xs opacity-75">
                        ({numImages} 点额度)
                      </span>
                    )}
                  </>
                )}
              </Button>

              {/* 额度不足提示 */}
              {user && userCredits && userCredits.available < numImages && (
                <div className="mt-3 p-3 bg-orange-50 border border-orange-200 rounded-lg">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 text-orange-600 mt-0.5 flex-shrink-0" />
                    <div className="text-sm">
                      <p className="font-medium text-orange-700">额度不足</p>
                      <p className="text-orange-600 mt-1">
                        需要 {numImages} 点额度，您当前还有 {userCredits.available} 点。
                        <Button variant="link" className="h-auto p-0 ml-1 text-orange-600 underline">
                          立即升级
                        </Button>
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* 右侧：结果展示区 */}
        <div className="space-y-6">
          {/* 生成进度 */}
          <GenerationProgress
            isGenerating={isGenerating}
            progress={generationProgress}
            status={generationStatus}
          />

          {/* 结果显示 */}
          <ResultDisplay
            result={generationResult}
            onGenerate={handleGenerate}
            onPromptReuse={handlePromptReuse}
          />
        </div>
      </div>
    </div>
  );
}