import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import {
  MAP_HOTSPOTS_CONFIG,
  MapHotspotItem,
  MapHotspotsConfig,
  MapVariantConfig,
  PolygonPoints,
} from '@/data/mapHotspots';

const CONFIG_PATH = path.join(process.cwd(), 'src', 'data', 'mapHotspots.ts');
const VALID_STAY_IDS = new Set(['levitacia', 'philosophy', 'bubbles']);

function isValidPolygon(poly: unknown): poly is PolygonPoints {
  return (
    Array.isArray(poly) &&
    poly.every(
      (pt) =>
        Array.isArray(pt) &&
        pt.length === 2 &&
        typeof pt[0] === 'number' &&
        typeof pt[1] === 'number' &&
        Number.isFinite(pt[0]) &&
        Number.isFinite(pt[1])
    )
  );
}

function validateVariant(raw: unknown): raw is MapVariantConfig {
  if (!raw || typeof raw !== 'object') return false;
  const v = raw as Record<string, unknown>;
  if (typeof v.image !== 'string' || typeof v.width !== 'number' || typeof v.height !== 'number') {
    return false;
  }
  if (!Array.isArray(v.hotspots)) return false;

  return v.hotspots.every((item) => {
    if (!item || typeof item !== 'object') return false;
    const h = item as Record<string, unknown>;
    if (typeof h.stayId !== 'string' || !VALID_STAY_IDS.has(h.stayId)) return false;
    if (typeof h.shortLabel !== 'string') return false;
    if (typeof h.pinX !== 'number' || typeof h.pinY !== 'number') return false;
    if (!Array.isArray(h.polygons)) return false;
    return h.polygons.every(isValidPolygon);
  });
}

function sanitizeHotspot(h: MapHotspotItem): MapHotspotItem {
  const cleanedPolygons = h.polygons
    .map((poly) => poly.map(([x, y]): [number, number] => [Math.round(x), Math.round(y)]))
    .filter((poly) => poly.length > 0);

  return {
    stayId: h.stayId,
    shortLabel: h.shortLabel,
    pinX: Number(h.pinX.toFixed(2)),
    pinY: Number(h.pinY.toFixed(2)),
    polygons: cleanedPolygons.length > 0 ? cleanedPolygons : [[]],
  };
}

function formatConfigFile(config: MapHotspotsConfig): string {
  const clean: MapHotspotsConfig = {
    desktop: {
      ...config.desktop,
      hotspots: config.desktop.hotspots.map(sanitizeHotspot),
    },
    mobile: {
      ...config.mobile,
      hotspots: config.mobile.hotspots.map(sanitizeHotspot),
    },
  };

  return `import { StayItem } from './resortData';

export type MapVariant = 'desktop' | 'mobile';

export type PolygonPoints = [number, number][];

export interface MapHotspotItem {
  stayId: StayItem['id'];
  shortLabel: string;
  pinX: number;
  pinY: number;
  polygons: PolygonPoints[];
}

export interface MapVariantConfig {
  image: string;
  width: number;
  height: number;
  hotspots: MapHotspotItem[];
}

export interface MapHotspotsConfig {
  desktop: MapVariantConfig;
  mobile: MapVariantConfig;
}

export const MAP_HOTSPOTS_CONFIG: MapHotspotsConfig = ${JSON.stringify(clean, null, 2)};

export function pointsToSvgString(points: PolygonPoints): string {
  return points.map(([x, y]) => \`\${Math.round(x)},\${Math.round(y)}\`).join(' ');
}
`;
}

export async function GET() {
  return NextResponse.json(MAP_HOTSPOTS_CONFIG);
}

export async function POST(req: Request) {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json(
      { error: 'Збереження конфігурації мапи доступне лише у dev-режимі' },
      { status: 403 }
    );
  }

  try {
    const body = (await req.json()) as Record<string, unknown>;
    if (!body || !validateVariant(body.desktop) || !validateVariant(body.mobile)) {
      return NextResponse.json({ error: 'Некоректний формат даних мапи' }, { status: 400 });
    }

    const nextConfig: MapHotspotsConfig = {
      desktop: body.desktop,
      mobile: body.mobile,
    };

    const fileContent = formatConfigFile(nextConfig);
    await fs.writeFile(CONFIG_PATH, fileContent, 'utf-8');

    return NextResponse.json({ ok: true, savedTo: 'src/data/mapHotspots.ts' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Помилка збереження';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
