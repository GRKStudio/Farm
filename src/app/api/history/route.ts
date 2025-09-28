import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "../_serverConfig";

export const runtime = "nodejs";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

type TelemetryRow = {
  sensor: unknown;
  ts: unknown;
  v: unknown;
};

const isTelemetryRow = (value: unknown): value is TelemetryRow =>
  isRecord(value) && "sensor" in value && "ts" in value && "v" in value;

const toSensorKey = (value: unknown): string | null => {
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "bigint") return String(value);
  return null;
};

const toFiniteNumber = (value: unknown): number | null => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  if (typeof value === "bigint") {
    const numeric = Number(value);
    return Number.isFinite(numeric) ? numeric : null;
  }
  if (value instanceof Date) {
    const timestamp = value.getTime();
    return Number.isFinite(timestamp) ? timestamp : null;
  }
  return null;
};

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
  const rows = Array.isArray(data) ? data.filter(isTelemetryRow) : [];

  for (const { sensor, ts, v } of rows) {
    const sensorKey = toSensorKey(sensor);
    const tsNumber = toFiniteNumber(ts);
    const valueNumber = toFiniteNumber(v);
    if (!sensorKey || tsNumber === null || valueNumber === null) continue;
    (series[sensorKey] ||= []).push({ ts: tsNumber, v: valueNumber });
  }

  return NextResponse.json({ ok: true, series });
}
