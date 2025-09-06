"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, RefreshCw } from "lucide-react";
import GalleryCard from "./GalleryCard";
import CategoryFilter from "./CategoryFilter";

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

interface GalleryGridProps {
  onTryIt?: (prompt: string) => void;
}

export default function GalleryGrid({ onTryIt }: GalleryGridProps) {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<GalleryItem[]>([]);
  const [categories, setCategories] = useState<string[]>(['all']);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // 模拟数据 - 实际应该从 API 获取
  const mockGalleryItems: GalleryItem[] = [
    {
      id: "1",
      title: "赛博朋克城市夜景",
      prompt: "cyberpunk cityscape at night, neon lights reflecting on wet streets, futuristic skyscrapers, rain, moody atmosphere, ultra detailed, 8k resolution",
      image_url: "https://images.unsplash.com/photo-1581833971358-2c8b550f87b3?w=500&h=500&fit=crop",
      category: "cyberpunk",
      likes: 234,
      parameters: {
        num_images: 1,
        output_format: "jpeg"
      }
    },
    {
      id: "2",
      title: "动漫风格少女",
      prompt: "anime girl with blue hair, cherry blossoms background, studio ghibli style, soft lighting, beautiful detailed eyes, watercolor style",
      image_url: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=500&h=500&fit=crop",
      category: "anime",
      likes: 189,
      parameters: {
        num_images: 1,
        output_format: "png"
      }
    },
    {
      id: "3",
      title: "专业人像摄影",
      prompt: "professional headshot portrait of a business person, natural lighting, high resolution, clean background, confident expression",
      image_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&h=500&fit=crop",
      category: "portrait",
      likes: 156,
      parameters: {
        num_images: 1,
        output_format: "jpeg"
      }
    },
    {
      id: "4",
      title: "魔幻森林风景",
      prompt: "magical fantasy forest landscape, floating islands, mystical creatures, ethereal lighting, concept art style, detailed environment",
      image_url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=500&h=500&fit=crop",
      category: "fantasy",
      likes: 298,
      parameters: {
        num_images: 1,
        output_format: "jpeg"
      }
    },
    {
      id: "5",
      title: "抽象几何艺术",
      prompt: "abstract geometric art, vibrant colors, modern digital art, clean lines, minimalist composition, contemporary style",
      image_url: "https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=500&h=500&fit=crop",
      category: "abstract",
      likes: 87,
      parameters: {
        num_images: 1,
        output_format: "png"
      }
    },
    {
      id: "6",
      title: "未来科技机器人",
      prompt: "futuristic robot design, metallic surface, blue glowing eyes, advanced technology, sci-fi concept art, detailed mechanical parts",
      image_url: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=500&h=500&fit=crop",
      category: "cyberpunk",
      likes: 167,
      parameters: {
        num_images: 1,
        output_format: "jpeg"
      }
    }
  ];

  // 初始化数据
  useEffect(() => {
    const loadGallery = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // 模拟 API 调用延迟
        await new Promise(resolve => setTimeout(resolve, 1000));

        // 实际应用中应该调用 API
        // const response = await fetch('/api/gallery');
        // const result = await response.json();
        
        const mockData = mockGalleryItems;
        setItems(mockData);

        // 提取分类
        const allCategories = ['all', ...Array.from(new Set(mockData.map(item => item.category)))];
        setCategories(allCategories);

      } catch (error) {
        console.error('Gallery loading failed:', error);
        setError('加载失败，请稍后重试');
      } finally {
        setIsLoading(false);
      }
    };

    loadGallery();
  }, []);

  // 分类筛选
  useEffect(() => {
    if (selectedCategory === 'all') {
      setFilteredItems(items);
    } else {
      setFilteredItems(items.filter(item => item.category === selectedCategory));
    }
  }, [items, selectedCategory]);

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
  };

  const handleLike = async (id: string) => {
    try {
      // 实际应用中调用 API
      // await fetch(`/api/gallery/${id}/like`, { method: 'POST' });
      
      // 更新本地状态
      setItems(prevItems =>
        prevItems.map(item =>
          item.id === id ? { ...item, likes: item.likes + 1 } : item
        )
      );
    } catch (error) {
      console.error('Like failed:', error);
    }
  };

  const handleRefresh = () => {
    setIsLoading(true);
    // 重新加载数据
    setTimeout(() => {
      setIsLoading(false);
    }, 1000);
  };

  // 计算每个分类的数量
  const categoryItemCounts = categories.reduce((acc, category) => {
    if (category === 'all') {
      acc[category] = items.length;
    } else {
      acc[category] = items.filter(item => item.category === category).length;
    }
    return acc;
  }, {} as Record<string, number>);

  if (error) {
    return (
      <Card className="p-8 text-center">
        <div className="space-y-4">
          <div className="mx-auto w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
            <AlertCircle className="h-6 w-6 text-red-600" />
          </div>
          <div>
            <h3 className="font-semibold text-lg mb-2">加载失败</h3>
            <p className="text-muted-foreground mb-4">{error}</p>
            <Button onClick={handleRefresh} variant="outline">
              <RefreshCw className="mr-2 h-4 w-4" />
              重试
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* 分类筛选器 */}
      <CategoryFilter
        categories={categories}
        selectedCategory={selectedCategory}
        onCategoryChange={handleCategoryChange}
        itemCounts={categoryItemCounts}
      />

      {/* Gallery 网格 */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <Skeleton className="aspect-square w-full" />
              <div className="p-4 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-2/3" />
                <div className="flex gap-2">
                  <Skeleton className="h-6 flex-1" />
                  <Skeleton className="h-6 flex-1" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <Card className="p-8 text-center">
          <div className="space-y-4">
            <div className="mx-auto w-12 h-12 rounded-full bg-muted flex items-center justify-center">
              <AlertCircle className="h-6 w-6 text-muted-foreground" />
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-2">暂无内容</h3>
              <p className="text-muted-foreground">
                {selectedCategory === 'all' 
                  ? '还没有任何作品，快来创建第一个吧！'
                  : `"${selectedCategory}" 分类下暂无作品`
                }
              </p>
            </div>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredItems.map((item) => (
            <GalleryCard
              key={item.id}
              item={item}
              onTryIt={onTryIt}
              onLike={handleLike}
            />
          ))}
        </div>
      )}

      {/* 加载更多按钮 */}
      {!isLoading && filteredItems.length > 0 && hasMore && (
        <div className="flex justify-center">
          <Button 
            variant="outline" 
            onClick={() => setPage(prev => prev + 1)}
            className="px-8"
          >
            加载更多作品
          </Button>
        </div>
      )}
    </div>
  );
}