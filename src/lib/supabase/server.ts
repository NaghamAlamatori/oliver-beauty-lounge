import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let serverClient: SupabaseClient | null = null;

/**
 * Returns a strictly server-side Supabase client using the Service Role key.
 * Never import this file into Client Components ("use client").
 */
export function getSupabaseAdmin(): SupabaseClient {
  if (typeof window !== "undefined") {
    throw new Error(
      "خطأ أمني: لا يمكن استدعاء عميل قاعدة البيانات الخادمي من المتصفح."
    );
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error(
      "إعدادات Supabase غير مكتملة على الخادم. يرجى التحقق من NEXT_PUBLIC_SUPABASE_URL و SUPABASE_SERVICE_ROLE_KEY."
    );
  }

  if (!serverClient) {
    serverClient = createClient(url, serviceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }

  return serverClient;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}
