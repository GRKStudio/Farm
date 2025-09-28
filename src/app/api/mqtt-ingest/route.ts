// src/app/api/mqtt-ingest/route.ts
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, INGEST_TOKEN } from "../_serverConfig";

export const runtime = "nodejs";

type PointInput = { sensor?: string; ts?: number; v?: number };
type TelemetryRow = { device_id: string; sensor: string; ts: number; v: number };
type IngestPayload = { deviceId?: unknown; points?: unknown };

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const parsePointInput = (value: unknown): PointInput | null => {
  if (!isRecord(value)) return null;

  const point: PointInput = {};
  const sensor = value["sensor"];
  const ts = value["ts"];
  const v = value["v"];

  if (typeof sensor === "string") point.sensor = sensor;
  if (typeof ts === "number") point.ts = ts;
  if (typeof v === "number") point.v = v;

  return point;
};

export async function POST(req: NextRequest) {
  const url = new URL(req.url);
  const token = url.searchParams.get("token");
  if (token !== INGEST_TOKEN) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "bad json" }, { status: 400 });
  }

  const payload: IngestPayload | undefined = isRecord(body) ? (body as IngestPayload) : undefined;
  const rawPoints = payload?.points;
  const deviceId = typeof payload?.deviceId === "string" ? payload.deviceId : "";
  const points = Array.isArray(rawPoints)
    ? rawPoints
        .map(parsePointInput)
        .filter((point): point is PointInput => point !== null)
    : [];

  if (!deviceId || points.length === 0) {
    return NextResponse.json({ ok: false, error: "deviceId and points required" }, { status: 400 });
  }

  const rows: TelemetryRow[] = points
    .map((p): TelemetryRow => ({
      device_id: deviceId,
      sensor: String(p.sensor ?? ""),
      ts: Number(p.ts ?? 0),
      v: Math.max(0, Math.min(4000, Number(p.v ?? 0))),
    }))
    .filter((r) => r.sensor !== "" && Number.isFinite(r.ts) && Number.isFinite(r.v));

  if (!rows.length) return NextResponse.json({ ok: false, error: "empty rows" }, { status: 400 });

  const { error } = await supabase.from("telemetry").insert(rows);
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  return NextResponse.json({ ok: true });
}
