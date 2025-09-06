"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { 
  Filter,
  Grid3X3,
  LayoutGrid,
  Sparkles,
  Image as ImageIcon,
  Palette,
  User,
  Mountain,
  Gamepad2
} from "lucide-react";

interface CategoryFilterProps {
  categories: string[];
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  itemCounts?: Record<string, number>;
}

export default function CategoryFilter({ 
  categories, 
  selectedCategory, 
  onCategoryChange,
  itemCounts = {}
}: CategoryFilterProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'masonry'>('grid');

  // 分类图标映射
  const getCategoryIcon = (category: string) => {
    const iconMap: Record<string, any> = {
      'all': Sparkles,
      'portrait': User,
      'landscape': Mountain,
      'anime': ImageIcon,
      'cyberpunk': Gamepad2,
      'fantasy': Palette,
      'abstract': Grid3X3,
      'general': LayoutGrid
    };

    const Icon = iconMap[category.toLowerCase()] || ImageIcon;
    return <Icon className="h-3 w-3" />;
  };

  // 分类显示名称映射
  const getCategoryDisplayName = (category: string) => {
    const nameMap: Record<string, string> = {
      'all': '全部',
      'portrait': '人像',
      'landscape': '风景',
      'anime': '动漫',
      'cyberpunk': '赛博朋克',
      'fantasy': '幻想',
      'abstract': '抽象',
      'general': '通用'
    };

    return nameMap[category.toLowerCase()] || category;
  };

  return (
    <div className="space-y-4">
      {/* 筛选器标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-primary" />
          <h3 className="font-semibold text-sm">分类筛选</h3>
        </div>
        
        {/* 视图模式切换 */}
        <div className="flex items-center border rounded-lg p-1">
          <Button
            size="sm"
            variant={viewMode === 'grid' ? 'default' : 'ghost'}
            className="h-6 w-6 p-0"
            onClick={() => setViewMode('grid')}
          >
            <Grid3X3 className="h-3 w-3" />
          </Button>
          <Button
            size="sm"
            variant={viewMode === 'masonry' ? 'default' : 'ghost'}
            className="h-6 w-6 p-0"
            onClick={() => setViewMode('masonry')}
          >
            <LayoutGrid className="h-3 w-3" />
          </Button>
        </div>
      </div>

      {/* 分类标签 */}
      <ScrollArea className="w-full whitespace-nowrap">
        <div className="flex gap-2 pb-2">
          {categories.map((category) => {
            const isSelected = selectedCategory === category;
            const count = itemCounts[category] || 0;
            const displayName = getCategoryDisplayName(category);
            
            return (
              <Badge
                key={category}
                variant={isSelected ? "default" : "outline"}
                className={`cursor-pointer transition-all duration-200 gap-1.5 px-3 py-2 text-xs font-medium whitespace-nowrap ${
                  isSelected 
                    ? 'bg-primary text-primary-foreground shadow-md' 
                    : 'hover:bg-primary/10 hover:border-primary/30 hover:text-primary'
                }`}
                onClick={() => onCategoryChange(category)}
              >
                {getCategoryIcon(category)}
                {displayName}
                {count > 0 && (
                  <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                    isSelected 
                      ? 'bg-primary-foreground/20 text-primary-foreground' 
                      : 'bg-muted text-muted-foreground'
                  }`}>
                    {count}
                  </span>
                )}
              </Badge>
            );
          })}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>

      {/* 快速筛选提示 */}
      {selectedCategory !== 'all' && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 rounded-lg p-3">
          <div className="flex items-center gap-1">
            {getCategoryIcon(selectedCategory)}
            <span className="font-medium">
              正在显示 "{getCategoryDisplayName(selectedCategory)}" 分类
            </span>
          </div>
          
          {itemCounts[selectedCategory] && (
            <span>({itemCounts[selectedCategory]} 个作品)</span>
          )}
          
          <Button
            size="sm"
            variant="ghost"
            className="h-auto p-0 text-primary hover:text-primary/80 ml-auto"
            onClick={() => onCategoryChange('all')}
          >
            查看全部
          </Button>
        </div>
      )}

      {/* 热门标签 */}
      {selectedCategory === 'all' && (
        <div className="space-y-2">
          <h4 className="text-xs font-medium text-muted-foreground">🔥 热门标签</h4>
          <div className="flex flex-wrap gap-1">
            {['人像摄影', '赛博朋克', '动漫风格', '抽象艺术', '科幻场景'].map((tag) => (
              <Badge 
                key={tag}
                variant="secondary"
                className="text-xs cursor-pointer hover:bg-primary/10 transition-colors"
              >
                {tag}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}