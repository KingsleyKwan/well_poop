/**
 * 順暢大師 Well Poop — 雲端儲檔設定（Supabase）
 *
 * 填寫 Supabase 嘅 Project URL 同 Publishable / Anon Key 後，
 * 遊戲內嘅 Google、Facebook、Email 雲端帳號登入同跨網站自動同步就會即刻啟用！
 *
 * 安全提示：
 * - supabaseUrl 同 supabaseAnonKey（Publishable Key）係設計畀瀏覽器前端公開使用，
 *   真正嘅存取安全由 Supabase Postgres Row Level Security (RLS) 保護（見 supabase-setup.sql）。
 * - 切勿喺呢度填入 service_role / secret key！
 */
export const CLOUD_CONFIG = {
  supabaseUrl: 'https://xgvkvgbafmjnedndvbzj.supabase.co',
  supabaseAnonKey: 'sb_publishable_-hTcz0xe-zp9Kk6gi-GQ6g_ajEBE0IZ',
  providers: {
    google: true,
    facebook: true,
    emailOtp: true,
  },
};
