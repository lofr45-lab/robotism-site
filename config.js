/* =====================================================================
   إعدادات ربط Supabase
   من لوحة Supabase: Project Settings ← API
   ضع رابط المشروع ومفتاح anon (أو publishable) فقط.
   تحذير: لا تضع مفتاح service_role هنا أبداً، فهذا الملف يراه كل زائر.
   ملاحظة: تسجيل الدخول يحتاج تشغيل الموقع من خادم (http/https) وليس file://
   ===================================================================== */
window.ROBOTISM_CONFIG = {
  SUPABASE_URL: "https://kyhvfeelrdwrosjwrymo.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_YznS0eiBSb6ZnwRHmJNKag_l-TgJeHr"   // مفتاح عام (publishable)، وحمايته تعتمد على RLS
};
