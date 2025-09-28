// src/app/api/_serverConfig.ts
// ⚠️ Репо должно быть приватным. Либо вместо SERVICE_ROLE_KEY используй ANON и открой RLS под insert.
export const SUPABASE_URL = "<вставь свой>";
export const SUPABASE_ANON_KEY = "<вставь свой>";            // чтение истории
export const SUPABASE_SERVICE_ROLE_KEY = "<вставь свой>";     // запись точек (сервер)
export const INGEST_TOKEN = "<любой длинный токен>";          // защита /api/mqtt-ingest
