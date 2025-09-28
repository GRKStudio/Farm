import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, INGEST_TOKEN } from "../_serverConfig";

export const runtime = "nodejs"; // гарантируем Node runtime

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

export async function POST(req: NextRequest) {
    const url = new URL(req.url);
    const token = url.searchParams.get("token");
    if (token !== INGEST_TOKEN) {
        return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
    }

    let body: any;
    try { body = await req.json(); } catch {
        return NextResponse.json({ ok: false, error: "bad json" }, { status: 400 });
    }

    const deviceId = String(body?.deviceId ?? "");
    const points = Array.isArray(body?.points) ? body.points : [];
    if (!deviceId || points.length === 0) {
        return NextResponse.json({ ok: false, error: "deviceId and points required" }, { status: 400 });
    }
    
    interface TelemetryRow {
        device_id: string;
        sensor: string;
        ts: number;
        v: number;
    }

    const rows: TelemetryRow[] = points
    .map((p: any): TelemetryRow => ({
        device_id: deviceId,
        sensor: String(p.sensor ?? ""),
        ts: Number(p.ts ?? 0),
        v: Math.max(0, Math.min(4000, Number(p.v ?? 0))),
    }))
    .filter((r: TelemetryRow) =>
        r.sensor !== "" && Number.isFinite(r.ts) && Number.isFinite(r.v)
    );

    if (!rows.length) return NextResponse.json({ ok: false, error: "empty rows" }, { status: 400 });

    const { error } = await supabase.from("telemetry").insert(rows);
    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

    return NextResponse.json({ ok: true });
}
