# 🎨 NanoBanana AI 生图网站开发计划

## 项目概述
基于 ShipAny Next.js 15 模板，开发一个专注于 AI 图像生成的 SaaS 平台，使用 Fal.ai 的 Nano-Banana 模型。

## API 信息
- **API Provider**: Fal.ai
- **Model**: fal-ai/nano-banana
- **API Documentation**: https://fal.ai/models/fal-ai/nano-banana/edit/api

## 核心功能
1. **首页生图编辑器** - 即开即用的生成体验
2. **Gallery 示例展示** - 灵感库与快速试用
3. **用户额度系统** - 免费试用 + 订阅制
4. **支付集成** - Stripe 订阅管理

## 订阅方案
- **免费用户**: 注册后每周3张
- **试用包**: 5张 - $4.9（一次性）
- **基础会员**: 每日3张 - $14.9/月
- **中级会员**: 每日10张 - $29.9/月
- **高级会员**: 每日20张 - $39.9/月

## 技术栈
- **框架**: Next.js 15 + TypeScript
- **UI**: Tailwind CSS 4 + shadcn/ui
- **数据库**: Supabase (PostgreSQL)
- **认证**: NextAuth 5.0
- **支付**: Stripe
- **AI API**: Fal.ai
- **存储**: AWS S3 兼容存储

## 实施阶段

### Phase 1: 环境准备与 API 集成（Day 1）
- [x] 创建开发计划文档
- [ ] 配置 Fal.ai API 客户端
- [ ] 扩展数据库结构（credits, generations, gallery）
- [ ] 创建基础 API 路由

### Phase 2: 核心生图功能（Day 2-3）
- [ ] 开发 ImageGenerator 主组件
- [ ] 实现提示词输入界面
- [ ] 添加图片上传功能（图生图）
- [ ] 实现生成进度显示
- [ ] 完成结果展示和下载

### Phase 3: Gallery 示例系统（Day 4）
- [ ] 改造 Showcase 为 Gallery 页面
- [ ] 实现分类筛选功能
- [ ] 添加 "Try it" 快速使用
- [ ] 创建示例数据管理

### Phase 4: 用户系统与商业化（Day 5-6）
- [ ] 实现额度检查和扣除
- [ ] 配置订阅方案
- [ ] 集成 Stripe 支付
- [ ] 开发用户中心页面

### Phase 5: 优化与测试（Day 7）
- [ ] UI/UX 美化优化
- [ ] Playwright E2E 测试
- [ ] 性能优化
- [ ] 移动端适配

## 文件结构规划

```
app/[locale]/
├── (default)/
│   ├── page.tsx (首页生图编辑器)
│   ├── gallery/ (示例展示)
│   └── pricing/ (定价页面)
├── (console)/
│   ├── my-generations/ (我的作品)
│   ├── my-credits/ (额度管理)
│   └── my-subscription/ (订阅管理)
└── api/
    ├── generate/ (图片生成)
    ├── gallery/ (示例获取)
    └── credits/ (额度管理)

components/
├── ai-generator/
│   ├── ImageGenerator.tsx
│   ├── PromptInput.tsx
│   ├── ImageUploader.tsx
│   ├── GenerationProgress.tsx
│   └── ResultDisplay.tsx
├── gallery/
│   ├── GalleryGrid.tsx
│   ├── GalleryCard.tsx
│   └── CategoryFilter.tsx
└── credits/
    ├── CreditsDisplay.tsx
    └── UpgradePrompt.tsx

lib/
├── fal/
│   ├── client.ts (Fal.ai 客户端)
│   └── types.ts (类型定义)
└── credits/
    └── manager.ts (额度管理)
```

## UI/UX 设计要点
- **即时反馈**: 所有操作都有视觉反馈
- **渐进式引导**: 从免费试用到付费转化
- **美观度**: 参考 Midjourney、DALL-E 设计标准
- **响应式**: 完美适配移动端和桌面端

## 质量保证
- 使用 Playwright 进行 E2E 测试
- 使用 mcp__context7 查询最佳实践
- 每个功能完成后立即测试验证
- 确保 Lighthouse 评分 > 90

## 开发原则
1. **最大化复用**: 充分利用现有模板组件
2. **渐进增强**: 先实现核心功能，再优化体验
3. **持续验证**: 每步都确保可运行
4. **美观优先**: UI 设计对标顶级 AI 产品

---

## 更新日志
- 2024-12-XX: 项目启动，创建开发计划
- 2024-12-XX: 开始 Phase 1 - API 集成

## 待获取信息
- [ ] Supabase 连接配置
- [ ] Fal.ai API Key
- [ ] Stripe 产品配置
- [ ] AWS S3 存储配置