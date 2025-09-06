import { Generation, GalleryItem, UserSubscription, CreditUsage } from "@/types/generation";
import { getSupabaseClient } from "@/models/db";

// ==================== 生成记录相关操作 ====================

export async function insertGeneration(generation: Generation) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("generations")
    .insert(generation)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function updateGeneration(id: string, updates: Partial<Generation>) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("generations")
    .update({
      ...updates,
      updated_at: new Date().toISOString()
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function findGenerationById(id: string): Promise<Generation | null> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("generations")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    return null;
  }

  return data;
}

export async function getUserGenerations(
  user_uuid: string,
  page: number = 1,
  limit: number = 20
): Promise<Generation[]> {
  const supabase = getSupabaseClient();
  const offset = (page - 1) * limit;
  
  const { data, error } = await supabase
    .from("generations")
    .select("*")
    .eq("user_uuid", user_uuid)
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    throw error;
  }

  return data || [];
}

// ==================== Gallery 相关操作 ====================

export async function insertGalleryItem(item: GalleryItem) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("gallery_items")
    .insert(item)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function getGalleryItems(
  category?: string,
  page: number = 1,
  limit: number = 20
): Promise<{ items: GalleryItem[]; total: number }> {
  const supabase = getSupabaseClient();
  const offset = (page - 1) * limit;

  let query = supabase
    .from("gallery_items")
    .select("*", { count: "exact" })
    .eq("is_featured", true)
    .order("created_at", { ascending: false });

  if (category && category !== "all") {
    query = query.eq("category", category);
  }

  const { data, error, count } = await query.range(offset, offset + limit - 1);

  if (error) {
    throw error;
  }

  return {
    items: data || [],
    total: count || 0
  };
}

export async function getFeaturedGalleryItems(limit: number = 12): Promise<GalleryItem[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("gallery_items")
    .select("*")
    .eq("is_featured", true)
    .order("likes", { ascending: false })
    .limit(limit);

  if (error) {
    throw error;
  }

  return data || [];
}

export async function incrementGalleryLikes(id: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.rpc("increment_gallery_likes", { item_id: id });

  if (error) {
    throw error;
  }
}

// ==================== 用户订阅相关操作 ====================

export async function getUserSubscription(user_uuid: string): Promise<UserSubscription | null> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("user_subscriptions")
    .select("*")
    .eq("user_uuid", user_uuid)
    .single();

  if (error) {
    return null;
  }

  return data;
}

export async function upsertUserSubscription(subscription: UserSubscription) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("user_subscriptions")
    .upsert(subscription, { onConflict: "user_uuid" })
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function updateUserSubscription(
  user_uuid: string, 
  updates: Partial<UserSubscription>
) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("user_subscriptions")
    .update({
      ...updates,
      updated_at: new Date().toISOString()
    })
    .eq("user_uuid", user_uuid)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

// ==================== 额度使用记录 ====================

export async function insertCreditUsage(usage: CreditUsage) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("credit_usage")
    .insert(usage)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function getUserCreditUsage(
  user_uuid: string,
  page: number = 1,
  limit: number = 50
): Promise<CreditUsage[]> {
  const supabase = getSupabaseClient();
  const offset = (page - 1) * limit;

  const { data, error } = await supabase
    .from("credit_usage")
    .select("*")
    .eq("user_uuid", user_uuid)
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    throw error;
  }

  return data || [];
}