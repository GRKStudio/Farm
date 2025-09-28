// src/app/api/_serverConfig.ts
// ⚠️ Репо должно быть приватным. Либо вместо SERVICE_ROLE_KEY используй ANON и открой RLS под insert.
export const SUPABASE_URL = "https://mdwkttivcnfhxdkiawxy.supabase.co";
export const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1kd2t0dGl2Y25maHhka2lhd3h5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkwNjU5MjAsImV4cCI6MjA3NDY0MTkyMH0.XtnoYJH7LS1kH0IAwc0nkjpeFCvlsxHcYA3dW9LeCHA";            // чтение истории
export const SUPABASE_SERVICE_ROLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1kd2t0dGl2Y25maHhka2lhd3h5Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1OTA2NTkyMCwiZXhwIjoyMDc0NjQxOTIwfQ.Ek0b5jkKxqfSx8nbk16WNiZhSIChwnHLpU-mJHMrZGk";     // запись точек (сервер)
export const INGEST_TOKEN = "queriembtr";          // защита /api/mqtt-ingest
