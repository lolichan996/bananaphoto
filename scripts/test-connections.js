#!/usr/bin/env node

/**
 * 测试 NanoBanana AI 项目的关键连接
 * - Fal.ai API 连接测试
 * - Supabase 数据库连接测试
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

async function testFalApi() {
  console.log('\n🔥 测试 Fal.ai API 连接...');
  
  const falApiKey = process.env.FAL_API_KEY;
  
  if (!falApiKey) {
    console.log('❌ FAL_API_KEY 未配置');
    return false;
  }
  
  try {
    const response = await fetch('https://fal.run/fal-ai/nano-banana/edit', {
      method: 'POST',
      headers: {
        'Authorization': `Key ${falApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: 'test connection',
        model_name: 'nanobanana',
        reference_image_url: '',
        num_inference_steps: 1,
        guidance_scale: 3.5,
        num_images: 1,
        seed: 42
      })
    });
    
    if (response.ok) {
      console.log('✅ Fal.ai API 连接成功');
      return true;
    } else {
      const error = await response.text();
      console.log(`❌ Fal.ai API 连接失败: ${response.status} - ${error}`);
      return false;
    }
  } catch (error) {
    console.log(`❌ Fal.ai API 连接错误: ${error.message}`);
    return false;
  }
}

async function testSupabaseConnection() {
  console.log('\n🛢️ 测试 Supabase 数据库连接...');
  
  const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  
  if (!supabaseUrl || !supabaseAnonKey) {
    console.log('❌ Supabase 配置未完整设置');
    return false;
  }
  
  try {
    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    
    // 测试连接
    const { data, error } = await supabase
      .from('gallery_items')
      .select('count')
      .limit(1);
    
    if (error) {
      console.log(`❌ Supabase 连接失败: ${error.message}`);
      return false;
    }
    
    console.log('✅ Supabase 数据库连接成功');
    return true;
  } catch (error) {
    console.log(`❌ Supabase 连接错误: ${error.message}`);
    return false;
  }
}

async function testEnvironmentVariables() {
  console.log('\n🔧 检查环境变量配置...');
  
  const requiredVars = [
    'FAL_API_KEY',
    'SUPABASE_URL', 
    'SUPABASE_ANON_KEY',
    'AUTH_SECRET'
  ];
  
  const missingVars = requiredVars.filter(varName => {
    const value = process.env[varName] || process.env[`NEXT_PUBLIC_${varName}`];
    return !value;
  });
  
  if (missingVars.length > 0) {
    console.log(`❌ 缺失环境变量: ${missingVars.join(', ')}`);
    return false;
  }
  
  console.log('✅ 所有必需的环境变量已配置');
  return true;
}

async function runTests() {
  console.log('🚀 NanoBanana AI 连接测试开始\n');
  
  const results = [];
  
  results.push(await testEnvironmentVariables());
  results.push(await testSupabaseConnection());
  results.push(await testFalApi());
  
  const allPassed = results.every(result => result === true);
  
  console.log('\n📊 测试结果总结:');
  console.log(`通过: ${results.filter(r => r).length}/${results.length}`);
  
  if (allPassed) {
    console.log('🎉 所有连接测试通过！项目准备就绪。');
    process.exit(0);
  } else {
    console.log('⚠️  部分测试失败，请检查配置。');
    process.exit(1);
  }
}

// 运行测试
runTests().catch(error => {
  console.error('测试过程中出现错误:', error);
  process.exit(1);
});