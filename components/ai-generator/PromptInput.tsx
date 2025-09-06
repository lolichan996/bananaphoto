"use client";

import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Wand2 } from "lucide-react";

interface PromptInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

export default function PromptInput({ 
  value, 
  onChange, 
  disabled = false,
  placeholder = "描述您想要生成的图像..." 
}: PromptInputProps) {
  const [charCount, setCharCount] = useState(value.length);

  const handleChange = (newValue: string) => {
    if (newValue.length <= 5000) {
      onChange(newValue);
      setCharCount(newValue.length);
    }
  };

  // 热门提示词示例
  const popularPrompts = [
    "赛博朋克城市夜景，霓虹灯，雨天，超高清",
    "动漫风格少女，樱花背景，吉卜力工作室风格",
    "专业人像摄影，自然光线，高分辨率",
    "魔幻风景，悬浮岛屿，巨龙，概念艺术",
    "未来科技感机器人，金属质感，蓝色发光",
    "水彩画风格花卉，柔和色彩，艺术感"
  ];

  const handlePromptClick = (prompt: string) => {
    if (!disabled) {
      handleChange(prompt);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="prompt" className="flex items-center gap-2 text-lg font-medium">
          <Wand2 className="h-5 w-5 text-primary" />
          创意提示词
        </Label>
        
        <div className="relative">
          <Textarea
            id="prompt"
            value={value}
            onChange={(e) => handleChange(e.target.value)}
            disabled={disabled}
            placeholder={placeholder}
            className="min-h-[120px] text-base leading-relaxed resize-none pr-20 bg-background/50 backdrop-blur-sm border-2 focus:border-primary/50 transition-all duration-200"
            style={{ 
              backgroundImage: 'linear-gradient(45deg, transparent 49%, rgba(var(--primary), 0.03) 49%, rgba(var(--primary), 0.03) 51%, transparent 51%)',
              backgroundSize: '20px 20px'
            }}
          />
          
          <div className="absolute bottom-3 right-3 text-xs text-muted-foreground bg-background/80 backdrop-blur px-2 py-1 rounded-md">
            {charCount}/5000
          </div>
        </div>
      </div>

      {/* 快速示例提示词 */}
      <div className="space-y-3">
        <Label className="text-sm font-medium text-muted-foreground">
          💡 点击快速使用：
        </Label>
        
        <div className="flex flex-wrap gap-2">
          {popularPrompts.map((prompt, index) => (
            <Badge
              key={index}
              variant="outline"
              className={`cursor-pointer text-xs px-3 py-2 hover:bg-primary/10 hover:border-primary/30 transition-all duration-200 ${
                disabled ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'
              }`}
              onClick={() => handlePromptClick(prompt)}
            >
              {prompt.length > 25 ? `${prompt.substring(0, 25)}...` : prompt}
            </Badge>
          ))}
        </div>
      </div>

      {/* 提示信息 */}
      {value.trim() && (
        <div className="bg-primary/5 border border-primary/20 rounded-lg p-3">
          <p className="text-sm text-muted-foreground">
            💫 <strong>提示：</strong> 详细描述能获得更好的生成效果。可以包含风格、颜色、光线、构图等元素。
          </p>
        </div>
      )}
    </div>
  );
}