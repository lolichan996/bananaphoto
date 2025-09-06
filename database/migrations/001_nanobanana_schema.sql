-- NanoBanana AI 生图网站数据库迁移脚本
-- 在 Supabase SQL Editor 中执行

-- 1. 创建生成记录表
CREATE TABLE IF NOT EXISTS generations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_uuid UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    prompt TEXT NOT NULL,
    negative_prompt TEXT,
    reference_image_url TEXT,
    result_image_urls TEXT[] DEFAULT '{}',
    mode VARCHAR(20) NOT NULL CHECK (mode IN ('text2img', 'img2img')),
    parameters JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    error_message TEXT,
    credits_used INTEGER NOT NULL DEFAULT 1
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_generations_user_uuid ON generations(user_uuid);
CREATE INDEX IF NOT EXISTS idx_generations_created_at ON generations(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_generations_status ON generations(status);

-- 2. 创建 Gallery 示例表
CREATE TABLE IF NOT EXISTS gallery_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    prompt TEXT NOT NULL,
    negative_prompt TEXT,
    image_url TEXT NOT NULL,
    category VARCHAR(50) NOT NULL DEFAULT 'general',
    parameters JSONB NOT NULL DEFAULT '{}',
    likes INTEGER NOT NULL DEFAULT 0,
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_gallery_items_category ON gallery_items(category);
CREATE INDEX IF NOT EXISTS idx_gallery_items_featured ON gallery_items(is_featured);
CREATE INDEX IF NOT EXISTS idx_gallery_items_likes ON gallery_items(likes DESC);

-- 3. 创建用户订阅表
CREATE TABLE IF NOT EXISTS user_subscriptions (
    user_uuid UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    subscription_tier VARCHAR(20) NOT NULL DEFAULT 'free' CHECK (subscription_tier IN ('free', 'trial', 'basic', 'premium', 'pro')),
    daily_limit INTEGER NOT NULL DEFAULT 0,
    daily_used INTEGER NOT NULL DEFAULT 0,
    weekly_limit INTEGER NOT NULL DEFAULT 3,
    weekly_used INTEGER NOT NULL DEFAULT 0,
    last_daily_reset TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_weekly_reset TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    subscription_expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. 创建额度使用记录表
CREATE TABLE IF NOT EXISTS credit_usage (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_uuid UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    generation_id UUID REFERENCES generations(id) ON DELETE SET NULL,
    credits_used INTEGER NOT NULL,
    operation_type VARCHAR(20) NOT NULL CHECK (operation_type IN ('generation', 'purchase', 'bonus', 'refund')),
    description TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_credit_usage_user_uuid ON credit_usage(user_uuid);
CREATE INDEX IF NOT EXISTS idx_credit_usage_created_at ON credit_usage(created_at DESC);

-- 5. 创建 Gallery 点赞增加函数
CREATE OR REPLACE FUNCTION increment_gallery_likes(item_id UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE gallery_items 
    SET likes = likes + 1, updated_at = NOW() 
    WHERE id = item_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 6. 创建用户订阅初始化函数
CREATE OR REPLACE FUNCTION initialize_user_subscription()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO user_subscriptions (user_uuid, subscription_tier, weekly_limit)
    VALUES (NEW.id, 'free', 3)
    ON CONFLICT (user_uuid) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 7. 创建触发器：用户注册时自动初始化订阅
DROP TRIGGER IF EXISTS trigger_initialize_user_subscription ON auth.users;
CREATE TRIGGER trigger_initialize_user_subscription
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION initialize_user_subscription();

-- 8. 创建每日重置函数
CREATE OR REPLACE FUNCTION reset_daily_limits()
RETURNS VOID AS $$
BEGIN
    UPDATE user_subscriptions 
    SET 
        daily_used = 0,
        last_daily_reset = NOW()
    WHERE 
        last_daily_reset < CURRENT_DATE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 9. 创建每周重置函数
CREATE OR REPLACE FUNCTION reset_weekly_limits()
RETURNS VOID AS $$
BEGIN
    UPDATE user_subscriptions 
    SET 
        weekly_used = 0,
        last_weekly_reset = NOW()
    WHERE 
        last_weekly_reset < DATE_TRUNC('week', NOW());
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 10. 插入默认 Gallery 分类数据
INSERT INTO gallery_items (title, prompt, image_url, category, is_featured) VALUES
('赛博朋克城市', 'cyberpunk cityscape at night, neon lights, rain, ultra detailed, 8k', 'https://example.com/cyberpunk.jpg', 'cyberpunk', true),
('动漫少女', 'anime girl with blue hair, cherry blossoms, studio ghibli style', 'https://example.com/anime.jpg', 'anime', true),
('写实人像', 'professional headshot portrait, natural lighting, high resolution', 'https://example.com/portrait.jpg', 'portrait', true),
('幻想风景', 'magical fantasy landscape, floating islands, dragons, concept art', 'https://example.com/fantasy.jpg', 'fantasy', true)
ON CONFLICT DO NOTHING;

-- 11. 设置 RLS (Row Level Security) 策略
ALTER TABLE generations ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE credit_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE gallery_items ENABLE ROW LEVEL SECURITY;

-- 用户只能查看自己的生成记录
CREATE POLICY "Users can view own generations" ON generations
    FOR SELECT USING (auth.uid() = user_uuid);

CREATE POLICY "Users can insert own generations" ON generations
    FOR INSERT WITH CHECK (auth.uid() = user_uuid);

-- 用户只能查看和更新自己的订阅信息
CREATE POLICY "Users can view own subscription" ON user_subscriptions
    FOR SELECT USING (auth.uid() = user_uuid);

CREATE POLICY "Users can update own subscription" ON user_subscriptions
    FOR UPDATE USING (auth.uid() = user_uuid);

-- Gallery 项目对所有人可见
CREATE POLICY "Gallery items are publicly viewable" ON gallery_items
    FOR SELECT USING (true);

-- 用户只能查看自己的额度使用记录
CREATE POLICY "Users can view own credit usage" ON credit_usage
    FOR SELECT USING (auth.uid() = user_uuid);

CREATE POLICY "Users can insert own credit usage" ON credit_usage
    FOR INSERT WITH CHECK (auth.uid() = user_uuid);

-- 12. 给 service_role 完全访问权限
CREATE POLICY "Service role has full access to generations" ON generations
    FOR ALL USING (current_setting('request.jwt.claims', true)::json->>'role' = 'service_role');

CREATE POLICY "Service role has full access to user_subscriptions" ON user_subscriptions
    FOR ALL USING (current_setting('request.jwt.claims', true)::json->>'role' = 'service_role');

CREATE POLICY "Service role has full access to credit_usage" ON credit_usage
    FOR ALL USING (current_setting('request.jwt.claims', true)::json->>'role' = 'service_role');

CREATE POLICY "Service role has full access to gallery_items" ON gallery_items
    FOR ALL USING (current_setting('request.jwt.claims', true)::json->>'role' = 'service_role');

-- 完成！
SELECT 'NanoBanana AI database migration completed successfully!' as status;