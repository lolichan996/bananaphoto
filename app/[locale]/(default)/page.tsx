import ImageGenerator from "@/components/ai-generator/ImageGenerator";
import Showcase from "@/components/blocks/showcase";
import Pricing from "@/components/blocks/pricing";
import FAQ from "@/components/blocks/faq";
import CTA from "@/components/blocks/cta";
import { getLandingPage } from "@/services/page";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  let canonicalUrl = `${process.env.NEXT_PUBLIC_WEB_URL}`;

  if (locale !== "en") {
    canonicalUrl = `${process.env.NEXT_PUBLIC_WEB_URL}/${locale}`;
  }

  return {
    alternates: {
      canonical: canonicalUrl,
    },
  };
}

export default async function LandingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const page = await getLandingPage(locale);

  return (
    <>
      {/* 核心功能：AI 生图编辑器 - 首屏即可使用 */}
      <ImageGenerator />
      
      {/* 示例展示 */}
      {page.showcase && <Showcase section={page.showcase} />}
      
      {/* 定价方案 */}
      {page.pricing && <Pricing pricing={page.pricing} />}
      
      {/* 常见问题 */}
      {page.faq && <FAQ section={page.faq} />}
      
      {/* 行动号召 */}
      {page.cta && <CTA section={page.cta} />}
    </>
  );
}
