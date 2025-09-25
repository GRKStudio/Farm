// lib/telemetry.ts

export type ZoneMode = "AUTO" | "ON" | "OFF";
export type ZoneState = { min: number; max: number; mode: ZoneMode };
export type ZonesMap = Map<number, ZoneState>;

export type ZoneParsed = {
  k: number;
  val?: number; // если пришло S{k}=..., то сюда попадёт текущее значение
  min: number;
  max: number;
  mode: ZoneMode;
};

export type FlagsParsed = {
  pump?: "ON" | "OFF" | "AUTO";
  light?: "ON" | "OFF" | "AUTO";
  fill?: "ON" | "OFF";
  water?: "LOW" | "OK" | "HIGH";
};

// Примеры поддерживаемых фрагментов:
// S1=1530 S2=1412 ...
const RE_S = /\bS(\d+)\s*=\s*(\d+)\b/gi;
// Z1:ON(M1200..X2000)
const RE_Z = /\bZ(\d+)\s*:\s*(AUTO|ON|OFF)\s*\(\s*M\s*(\d+)\s*\.\.\s*X\s*(\d+)\s*\)/gi;

export function parseStatusLine(line: string): { zones: ZoneParsed[]; flags: FlagsParsed } {
  const sVals = new Map<number, number>();
  let m: RegExpExecArray | null;

  // 1) Значения датчиков S1..S6 (если есть)
  while ((m = RE_S.exec(line))) {
    const k = +m[1];
    const v = +m[2];
    sVals.set(k, v);
  }

  // 2) Зоны Z1..Z6
  const zones: ZoneParsed[] = [];
  while ((m = RE_Z.exec(line))) {
    const k = +m[1];
    const mode = m[2].toUpperCase() as ZoneMode;
    const min = +m[3];
    const max = +m[4];
    zones.push({ k, val: sVals.get(k), min, max, mode });
  }

  // 3) Общие флаги (PUMP/LIGHT/FILL/WATER)
  const flags: FlagsParsed = {};
  const p = /PUMP=(AUTO|ON|OFF)/i.exec(line);
  if (p) {
    flags.pump = p[1].toUpperCase() as "AUTO" | "ON" | "OFF";
  }
  const l = /LIGHT=(AUTO|ON|OFF)/i.exec(line);
  if (l) {
    flags.light = l[1].toUpperCase() as "AUTO" | "ON" | "OFF";
  }
  const f = /FILL=(ON|OFF)/i.exec(line);
  if (f) {
    flags.fill = f[1].toUpperCase() as "ON" | "OFF";
  }
  const w = /WATER=(LOW|OK|HIGH)/i.exec(line);
  if (w) {
    flags.water = w[1].toUpperCase() as "LOW" | "OK" | "HIGH";
  }

  return { zones, flags };
}
