import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, INGEST_TOKEN } from "../_serverConfig";

export const runtime = "nodejs"; // ensure Node runtime

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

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

const toSensorValue = (value: unknown): string | null => {
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "bigint") return String(value);
  return null;
};

interface TelemetryRow {
  device_id: string;
  sensor: string;
  ts: number;
  v: number;
}

export async function POST(req: NextRequest) {
  const url = new URL(req.url);
  const token = url.searchParams.get("token");
  if (token !== INGEST_TOKEN) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "bad json" }, { status: 400 });
  }

  if (!isRecord(payload)) {
    return NextResponse.json({ ok: false, error: "bad json" }, { status: 400 });
  }

  const rawDeviceId = payload.deviceId;
  const deviceId =
    typeof rawDeviceId === "string"
      ? rawDeviceId.trim()
      : typeof rawDeviceId === "number"
        ? String(rawDeviceId)
        : "";

  const rawPoints = Array.isArray(payload.points)
    ? payload.points.filter(isRecord)
    : [];

  if (!deviceId || rawPoints.length === 0) {
    return NextResponse.json({ ok: false, error: "deviceId and points required" }, { status: 400 });
  }

  const rows: TelemetryRow[] = rawPoints
    .map((point): TelemetryRow | null => {
      const sensor = toSensorValue(point.sensor);
      const ts = toFiniteNumber(point.ts);
      const value = toFiniteNumber(point.v);
      if (!sensor || ts === null || value === null) {
        return null;
      }
      const clamped = Math.max(0, Math.min(4000, value));
      return {
        device_id: deviceId,
        sensor,
        ts,
        v: clamped,
      };
    })
    .filter((row): row is TelemetryRow => row !== null);

  if (!rows.length) return NextResponse.json({ ok: false, error: "empty rows" }, { status: 400 });

  const { error } = await supabase.from("telemetry").insert(rows);
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  return NextResponse.json({ ok: true });
}

