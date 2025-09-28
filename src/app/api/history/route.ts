import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "../_serverConfig";

export const runtime = "nodejs";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const deviceId = url.searchParams.get("deviceId") ?? "";
  const hours = Number(url.searchParams.get("hours") ?? "24");
  if (!deviceId) return NextResponse.json({ ok: false, error: "deviceId required" }, { status: 400 });

  const since = Date.now() - Math.max(1, hours) * 3600_000;

  const { data, error } = await supabase
    .from("telemetry")
    .select("sensor, ts, v")
    .eq("device_id", deviceId)
    .gte("ts", since)
    .order("ts", { ascending: true })
    .limit(20000);

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  const series: Record<string, { ts: number; v: number }[]> = {};
  for (const row of data ?? []) {
    const s = String((row as any).sensor);
    (series[s] ||= []).push({ ts: Number((row as any).ts), v: Number((row as any).v) });
  }

  return NextResponse.json({ ok: true, series });
}
