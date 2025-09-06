# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

这是一个基于 Next.js 15 + TypeScript 的 AI SaaS 快速启动模板，使用 App Router、Tailwind CSS、shadcn/ui 组件库，支持国际化、认证、支付等功能。

## 开发命令

### 核心开发命令
```bash
# 启动开发服务器 (推荐使用 turbopack)
pnpm dev

# 构建项目
pnpm build

# 启动生产环境
pnpm start

# 代码检查
pnpm lint

# 包分析 (bundle analysis)
pnpm analyze
```

### Cloudflare Pages 部署
```bash
# 构建 Cloudflare Pages
pnpm cf:build

# 本地预览
pnpm cf:preview  

# 部署到 Cloudflare
pnpm cf:deploy
```

### Docker 部署
```bash
# 构建 Docker 镜像
pnpm docker:build
```

## 技术栈架构

### 核心框架
- **Next.js 15** - App Router，支持 RSC 和服务端渲染
- **React 19** - 使用函数式组件和 hooks
- **TypeScript** - 严格类型检查，target ES2017
- **Tailwind CSS 4** - 原子化CSS，配合 shadcn/ui

### 关键功能模块
- **认证**: next-auth 5.0 (Google/GitHub OAuth)
- **国际化**: next-intl (支持中英文)
- **支付**: Stripe 集成
- **数据库**: Supabase (PostgreSQL)
- **存储**: AWS S3 兼容存储
- **AI集成**: 支持多种 AI 提供商 (OpenAI, DeepSeek, Replicate 等)

### 路由结构

```
shipany_v2/
├── app/
│   ├── [locale]/           # 国际化路由
│   │   ├── (default)/      # 主站页面 (landing, pricing, etc.)
│   │   ├── (admin)/        # 管理后台
│   │   └── auth/           # 认证页面
│   ├── api/                # API 路由
│   │   ├── checkout/       # Stripe 支付
│   │   ├── auth/           # 认证API
│   │   └── demo/           # 演示API
│   └── globals.css         # 全局样式
├── components/
│   ├── blocks/             # 页面布局块 (header, footer, hero)
│   ├── ui/                 # shadcn/ui 可复用组件
│   ├── dashboard/          # 仪表板组件
│   └── console/            # 控制台组件
├── i18n/
│   ├── messages/           # 全局翻译 (en.json, zh.json)
│   └── pages/              # 页面级翻译
├── lib/                    # 工具函数库
├── models/                 # 数据模型
├── services/               # 业务逻辑服务
├── types/                  # TypeScript 类型定义
├── contexts/               # React Context
└── hooks/                  # 自定义 hooks
```

## 配置文件说明

### 环境变量配置
复制并配置环境变量：
```bash
cp .env.example .env.local
```

关键环境变量：
- `SUPABASE_URL`, `SUPABASE_ANON_KEY` - Supabase 数据库
- `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` - Google OAuth  
- `STRIPE_PUBLIC_KEY`, `STRIPE_PRIVATE_KEY` - Stripe 支付
- `STORAGE_*` - AWS S3 兼容存储配置

### shadcn/ui 组件系统
- 配置文件：`components.json`
- 基础路径：`@/*` 映射到项目根目录
- UI组件路径：`@/components/ui`
- 工具函数：`@/lib/utils`

## 开发规范

### 组件开发
- 使用函数式组件和 React hooks
- 组件名采用 CamelCase 命名
- UI 组件存放在 `components/ui/`
- 布局组件存放在 `components/blocks/`
- 使用 TypeScript 确保类型安全

### 样式管理  
- 优先使用 Tailwind CSS 原子类
- 主题配置在 `app/theme.css` 
- 支持明暗主题切换 (next-themes)
- 使用 shadcn/ui 组件保持设计一致性

### 国际化 (i18n)
- 页面级翻译：`i18n/pages/[page-name]/`
- 全局消息：`i18n/messages/` 
- 路由格式：`/[locale]/page-name`
- 支持语言：英文 (en)、中文 (zh)

### 认证流程
- 基于 next-auth 5.0 
- 支持 Google One Tap 登录
- 会话管理通过 JWT tokens
- 管理员权限通过 `ADMIN_EMAILS` 环境变量

### API 开发
- API 路由在 `app/api/` 目录
- 支付相关：`/api/checkout`, `/api/stripe-notify`
- 用户相关：`/api/get-user-info`, `/api/get-user-credits`
- 认证相关：`/api/auth/*` (next-auth 处理)

## 部署配置

### Vercel 部署
项目已配置 `vercel.json`，支持一键部署到 Vercel

### Cloudflare Pages 部署  
1. 复制配置文件：`cp wrangler.toml.example wrangler.toml`
2. 配置环境变量到 `wrangler.toml` 的 `[vars]` 部分
3. 运行：`pnpm cf:deploy`

### Docker 部署
使用提供的 Dockerfile，支持 standalone 输出模式

## 常见任务

### 添加新页面
1. 在 `app/[locale]/(default)/` 下创建页面
2. 在 `i18n/pages/` 下添加对应翻译文件
3. 在 `types/pages/` 下定义类型 (如需要)

### 添加新API路由  
1. 在 `app/api/` 下创建路由目录
2. 创建 `route.ts` 文件，导出 GET/POST 等方法
3. 在 `services/` 中实现业务逻辑

### 添加新组件
1. 在 `components/` 对应目录下创建组件
2. 在 `types/` 下定义组件 props 类型
3. 使用 shadcn/ui 组件确保样式一致性

### 主题定制
访问 [shadcn-ui-theme-generator](https://zippystarter.com/tools/shadcn-ui-theme-generator) 生成主题，然后更新 `app/theme.css`