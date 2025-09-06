import GalleryGrid from "@/components/gallery/GalleryGrid";
import { Separator } from "@/components/ui/separator";
import { Sparkles, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default async function GalleryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* 页面标题 */}
      <div className="text-center mb-8 space-y-4">
        <div className="flex items-center justify-center gap-2">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Sparkles className="h-6 w-6 text-primary" />
          </div>
          <h1 className="text-3xl font-bold">创意灵感库</h1>
        </div>
        
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          发现精选的 AI 生成作品，获得创作灵感。点击 "Try it" 即可使用相同提示词创作。
        </p>

        {/* 快速跳转到生成器 */}
        <div className="flex justify-center">
          <Button asChild size="lg" className="gap-2">
            <Link href="/">
              <Sparkles className="h-4 w-4" />
              开始创作
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>

      <Separator className="mb-8" />

      {/* Gallery 网格 */}
      <GalleryGrid />
    </div>
  );
}