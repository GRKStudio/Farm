// src/app/api/history/route.ts
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "../_serverConfig";

export const runtime = "nodejs";

type TelemetryRow = { sensor: string; ts: number; v: number };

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
  for (const row of (data ?? []) as TelemetryRow[]) {
    (series[row.sensor] ||= []).push({ ts: row.ts, v: row.v });
  }

  return NextResponse.json({ ok: true, series });
}
