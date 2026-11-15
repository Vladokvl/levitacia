'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Check,
  Copy,
  MapPin,
  MousePointer2,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Undo2,
} from 'lucide-react';
import {
  MAP_HOTSPOTS_CONFIG,
  MapHotspotItem,
  MapHotspotsConfig,
  MapVariant,
  PolygonPoints,
  pointsToSvgString,
} from '@/data/mapHotspots';
import { STAYS_DATA, StayItem } from '@/data/resortData';

type EditorMode = 'polygon' | 'pin';

function cloneConfig(cfg: MapHotspotsConfig): MapHotspotsConfig {
  return JSON.parse(JSON.stringify(cfg)) as MapHotspotsConfig;
}

export default function MapEditorPage() {
  const [config, setConfig] = useState<MapHotspotsConfig>(() =>
    cloneConfig(MAP_HOTSPOTS_CONFIG)
  );
  const [variant, setVariant] = useState<MapVariant>('desktop');
  const [selectedStayId, setSelectedStayId] = useState<StayItem['id']>('levitacia');
  const [selectedPolyIdx, setSelectedPolyIdx] = useState<number>(0);
  const [mode, setMode] = useState<EditorMode>('polygon');
  const [draggingPointIdx, setDraggingPointIdx] = useState<number | null>(null);
  const [draggingPin, setDraggingPin] = useState(false);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [saveMessage, setSaveMessage] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);

  const currentVariant = config[variant];
  const activeHotspot = useMemo(
    () =>
      currentVariant.hotspots.find((h) => h.stayId === selectedStayId) ??
      currentVariant.hotspots[0],
    [currentVariant.hotspots, selectedStayId]
  );

  const polygons = useMemo<PolygonPoints[]>(
    () => (activeHotspot.polygons.length > 0 ? activeHotspot.polygons : [[]]),
    [activeHotspot.polygons]
  );
  const safePolyIdx = Math.min(selectedPolyIdx, polygons.length - 1);
  const activePoints = useMemo<PolygonPoints>(
    () => polygons[safePolyIdx] ?? [],
    [polygons, safePolyIdx]
  );

  const selectStay = useCallback((id: StayItem['id']) => {
    setSelectedStayId(id);
    setSelectedPolyIdx(0);
    setDraggingPointIdx(null);
  }, []);

  const switchVariant = useCallback((v: MapVariant) => {
    setVariant(v);
    setSelectedPolyIdx(0);
    setDraggingPointIdx(null);
  }, []);

  // Convert pointer event into viewBox coordinates + clamped percentages
  const getCoordsFromPointer = useCallback(
    (clientX: number, clientY: number) => {
      const el = stageRef.current;
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      const nx = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
      const ny = Math.min(Math.max((clientY - rect.top) / rect.height, 0), 1);

      return {
        x: Math.round(nx * currentVariant.width),
        y: Math.round(ny * currentVariant.height),
        pctX: Number((nx * 100).toFixed(2)),
        pctY: Number((ny * 100).toFixed(2)),
      };
    },
    [currentVariant.height, currentVariant.width]
  );

  const updateActiveHotspot = useCallback(
    (updater: (h: MapHotspotItem) => MapHotspotItem) => {
      setConfig((prev) => ({
        ...prev,
        [variant]: {
          ...prev[variant],
          hotspots: prev[variant].hotspots.map((h) =>
            h.stayId === selectedStayId ? updater(h) : h
          ),
        },
      }));
      setSaveState('idle');
    },
    [selectedStayId, variant]
  );

  const updateActivePolygonPoints = useCallback(
    (updater: (pts: PolygonPoints) => PolygonPoints) => {
      updateActiveHotspot((h) => {
        const list: PolygonPoints[] = h.polygons.length > 0 ? h.polygons : [[]];
        const targetIdx = Math.min(safePolyIdx, list.length - 1);
        return {
          ...h,
          polygons: list.map((poly, idx) => (idx === targetIdx ? updater(poly) : poly)),
        };
      });
    },
    [safePolyIdx, updateActiveHotspot]
  );

  useEffect(() => {
    if (draggingPointIdx === null && !draggingPin) return;

    const handlePointerMove = (e: PointerEvent) => {
      const coords = getCoordsFromPointer(e.clientX, e.clientY);
      if (!coords) return;

      if (draggingPin) {
        updateActiveHotspot((h) => ({ ...h, pinX: coords.pctX, pinY: coords.pctY }));
      } else if (draggingPointIdx !== null) {
        updateActivePolygonPoints((pts) =>
          pts.map((pt, idx) => (idx === draggingPointIdx ? [coords.x, coords.y] : pt))
        );
      }
    };

    const handlePointerUp = () => {
      setDraggingPointIdx(null);
      setDraggingPin(false);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [draggingPin, draggingPointIdx, getCoordsFromPointer, updateActiveHotspot, updateActivePolygonPoints]);

  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (draggingPointIdx !== null || draggingPin) return;
    const target = e.target as HTMLElement;
    if (target.dataset.handle) return;

    const coords = getCoordsFromPointer(e.clientX, e.clientY);
    if (!coords) return;

    if (mode === 'pin') {
      updateActiveHotspot((h) => ({ ...h, pinX: coords.pctX, pinY: coords.pctY }));
    } else {
      updateActivePolygonPoints((pts) => [...pts, [coords.x, coords.y]]);
    }
  };

  const addNewPolygon = () => {
    const nextIdx = polygons.length;
    updateActiveHotspot((h) => ({
      ...h,
      polygons: [...(h.polygons.length > 0 ? h.polygons : [[]]), []],
    }));
    setSelectedPolyIdx(nextIdx);
    setMode('polygon');
  };

  const removeActivePolygon = () => {
    if (polygons.length <= 1) {
      updateActiveHotspot((h) => ({ ...h, polygons: [[]] }));
      setSelectedPolyIdx(0);
      return;
    }
    const nextIdx = Math.max(0, safePolyIdx - 1);
    updateActiveHotspot((h) => ({
      ...h,
      polygons: h.polygons.filter((_, i) => i !== safePolyIdx),
    }));
    setSelectedPolyIdx(nextIdx);
  };

  const removePointAt = (idx: number) => {
    updateActivePolygonPoints((pts) => pts.filter((_, i) => i !== idx));
  };

  const undoLastPoint = () => {
    updateActivePolygonPoints((pts) => pts.slice(0, -1));
  };

  const clearPolygon = () => {
    updateActivePolygonPoints(() => []);
  };

  const resetAllToSaved = () => {
    setConfig(cloneConfig(MAP_HOTSPOTS_CONFIG));
    setSelectedPolyIdx(0);
    setSaveState('idle');
    setSaveMessage('');
  };

  const handleSaveToProject = async () => {
    setSaveState('saving');
    setSaveMessage('');
    try {
      const res = await fetch('/api/map-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Помилка збереження');
      }
      setSaveState('saved');
      setSaveMessage('Збережено в src/data/mapHotspots.ts');
    } catch (err) {
      setSaveState('error');
      setSaveMessage(err instanceof Error ? err.message : 'Не вдалося зберегти');
    }
  };

  const handleCopyCode = async () => {
    const snippet = JSON.stringify(config, null, 2);
    await navigator.clipboard.writeText(snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleRadius = Math.max(Math.round(currentVariant.width * 0.0085), 8);
  const strokeW = Math.max(Math.round(currentVariant.width * 0.0022), 2);

  return (
    <main className="min-h-screen bg-canvas px-4 py-6 text-ink sm:px-8 sm:py-8">
      <div className="mx-auto max-w-[1440px]">
        {/* Top Bar */}
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-ink/10 pb-5">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white px-4 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-ink transition-colors hover:border-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>На сайт</span>
            </Link>
            <div>
              <h1 className="font-sans text-xl font-normal tracking-[-0.01em] text-ink sm:text-2xl">
                Редактор полігонів мапи
              </h1>
              <p className="font-mono text-[11px] text-slate">
                Desktop {config.desktop.width}×{config.desktop.height} · Mobile{' '}
                {config.mobile.width}×{config.mobile.height}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={resetAllToSaved}
              className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-white px-4 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-ink/80 hover:border-ink hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Скинути</span>
            </button>

            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-white px-4 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-ink/80 hover:border-ink hover:text-ink"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-bronze-dark" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Скопійовано' : 'Копіювати JSON'}</span>
            </button>

            <button
              type="button"
              onClick={handleSaveToProject}
              disabled={saveState === 'saving'}
              className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-bronze-dark disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{saveState === 'saving' ? 'Збереження...' : 'Зберегти в проєкт'}</span>
            </button>
          </div>
        </header>

        {saveMessage && (
          <div
            className={`mb-5 rounded-xl border px-4 py-2.5 font-mono text-xs ${
              saveState === 'error'
                ? 'border-red-300 bg-red-50 text-red-800'
                : 'border-bronze/40 bg-surface text-ink'
            }`}
          >
            {saveMessage}
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Interactive Canvas */}
          <div className="lg:col-span-8">
            {/* Variant & Tool Bar */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex rounded-full border border-ink/15 bg-white p-1">
                {(['desktop', 'mobile'] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => switchVariant(v)}
                    className={`rounded-full px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${
                      variant === v ? 'bg-ink text-white' : 'text-ink/70 hover:text-ink'
                    }`}
                  >
                    {v === 'desktop' ? 'Desktop 16:9' : 'Mobile 9:16'}
                  </button>
                ))}
              </div>

              <div className="inline-flex rounded-full border border-ink/15 bg-white p-1">
                <button
                  type="button"
                  onClick={() => setMode('polygon')}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${
                    mode === 'polygon' ? 'bg-ink text-white' : 'text-ink/70 hover:text-ink'
                  }`}
                >
                  <MousePointer2 className="h-3 w-3" />
                  <span>Точки полігону</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMode('pin')}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${
                    mode === 'pin' ? 'bg-ink text-white' : 'text-ink/70 hover:text-ink'
                  }`}
                >
                  <MapPin className="h-3 w-3" />
                  <span>Позиція піна</span>
                </button>
              </div>
            </div>

            {/* Map Stage */}
            <div className="rounded-2xl border border-ink/10 bg-surface p-3 sm:p-4">
              <div
                ref={stageRef}
                onClick={handleStageClick}
                className={`relative mx-auto w-full select-none overflow-hidden rounded-xl bg-obsidian cursor-crosshair ${
                  variant === 'desktop'
                    ? 'aspect-[16/9]'
                    : 'aspect-[9/16] max-w-[430px]'
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={currentVariant.image}
                  alt={`Мапа ${variant}`}
                  draggable={false}
                  className="pointer-events-none h-full w-full object-cover object-center"
                />

                <svg
                  viewBox={`0 0 ${currentVariant.width} ${currentVariant.height}`}
                  className="pointer-events-none absolute inset-0 z-10 h-full w-full"
                >
                  {currentVariant.hotspots.map((spot) => {
                    const isStaySelected = spot.stayId === selectedStayId;
                    return spot.polygons.map((poly, polyIdx) => {
                      if (poly.length === 0) return null;
                      const isActivePoly = isStaySelected && polyIdx === safePolyIdx;
                      return (
                        <polygon
                          key={`${spot.stayId}-poly-${polyIdx}`}
                          points={pointsToSvgString(poly)}
                          fill={
                            isActivePoly
                              ? 'rgba(212, 176, 138, 0.36)'
                              : isStaySelected
                                ? 'rgba(212, 176, 138, 0.18)'
                                : 'rgba(255, 255, 255, 0.06)'
                          }
                          stroke={
                            isActivePoly
                              ? '#DFC19E'
                              : isStaySelected
                                ? 'rgba(223, 193, 158, 0.72)'
                                : 'rgba(255, 255, 255, 0.4)'
                          }
                          strokeWidth={
                            isActivePoly
                              ? strokeW * 1.4
                              : isStaySelected
                                ? strokeW
                                : strokeW * 0.75
                          }
                        />
                      );
                    });
                  })}

                  {/* Draggable Vertex Handles for active polygon */}
                  {activePoints.map(([px, py], idx) => (
                    <g
                      key={`${selectedStayId}-p${safePolyIdx}-pt-${idx}`}
                      className="pointer-events-auto cursor-grab active:cursor-grabbing"
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        setDraggingPointIdx(idx);
                      }}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        removePointAt(idx);
                      }}
                    >
                      <circle
                        data-handle="vertex"
                        cx={px}
                        cy={py}
                        r={handleRadius}
                        fill="#141816"
                        stroke="#DFC19E"
                        strokeWidth={strokeW}
                      />
                      <text
                        data-handle="vertex"
                        x={px}
                        y={py + handleRadius * 0.35}
                        textAnchor="middle"
                        fontSize={handleRadius * 1.05}
                        fill="#FAF9F5"
                        className="pointer-events-none font-mono"
                      >
                        {idx + 1}
                      </text>
                    </g>
                  ))}
                </svg>

                {/* Pins (draggable in any mode) */}
                {currentVariant.hotspots.map((spot) => {
                  const isSelected = spot.stayId === selectedStayId;
                  return (
                    <button
                      key={`pin-${spot.stayId}`}
                      type="button"
                      data-handle="pin"
                      style={{ left: `${spot.pinX}%`, top: `${spot.pinY}%` }}
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        selectStay(spot.stayId);
                        setDraggingPin(true);
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        selectStay(spot.stayId);
                      }}
                      className={`absolute z-20 -translate-x-1/2 -translate-y-1/2 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] transition-transform ${
                        isSelected
                          ? 'scale-105 cursor-move border-bronze-light bg-ink text-white'
                          : 'border-white/70 bg-white/90 text-ink hover:bg-white'
                      }`}
                    >
                      <span data-handle="pin" className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-bronze" />
                        {spot.shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>

              <p className="mt-3 text-center font-mono text-[11px] text-slate">
                Клік на мапу додає вершину (у режимі «Точки») або ставить пін (у режимі «Пін»).
                Перетягуйте точки чи пін мишею; правий клік на точці видаляє її.
              </p>
            </div>
          </div>

          {/* Inspector Sidebar */}
          <aside className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-5 lg:col-span-4">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-bronze-dark">
                Об’єкт для редагування
              </span>
              <div className="mt-2.5 flex flex-col gap-2">
                {STAYS_DATA.map((stay) => {
                  const isSelected = selectedStayId === stay.id;
                  const spot = currentVariant.hotspots.find((h) => h.stayId === stay.id);
                  const polyCount = spot?.polygons.filter((p) => p.length > 0).length ?? 0;
                  const totalPts =
                    spot?.polygons.reduce((acc, p) => acc + p.length, 0) ?? 0;
                  return (
                    <button
                      key={stay.id}
                      type="button"
                      onClick={() => selectStay(stay.id)}
                      className={`flex items-center justify-between rounded-xl border px-4 py-2.5 text-left transition-colors ${
                        isSelected
                          ? 'border-ink bg-ink text-white'
                          : 'border-ink/15 bg-canvas text-ink hover:border-ink/40'
                      }`}
                    >
                      <span className="font-sans text-sm font-normal uppercase tracking-[0.06em]">
                        {stay.name}
                      </span>
                      <span className="font-mono text-[10px] opacity-75">
                        {polyCount} зон · {totalPts} тчк
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Individual Polygons List for Active Stay */}
            <div className="border-t border-ink/10 pt-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate">
                  Контури об’єкта ({polygons.length})
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={addNewPolygon}
                    className="inline-flex items-center gap-1 rounded-full border border-ink/20 bg-surface px-2.5 py-1 font-mono text-[10px] font-medium text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white"
                  >
                    <Plus className="h-3 w-3" />
                    <span>Додати контур</span>
                  </button>
                  {polygons.length > 1 && (
                    <button
                      type="button"
                      onClick={removeActivePolygon}
                      title="Видалити активний контур"
                      className="inline-flex items-center rounded-full border border-ink/15 p-1 text-red-700 hover:border-red-400"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {polygons.map((poly, idx) => {
                  const isActivePoly = idx === safePolyIdx;
                  return (
                    <button
                      key={`poly-tab-${idx}`}
                      type="button"
                      onClick={() => {
                        setSelectedPolyIdx(idx);
                        setDraggingPointIdx(null);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] transition-colors ${
                        isActivePoly
                          ? 'border-ink bg-ink text-white'
                          : 'border-ink/15 bg-canvas text-ink/80 hover:border-ink/40'
                      }`}
                    >
                      <span>#{idx + 1}</span>
                      <span className="opacity-70">({poly.length})</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Pin Coordinates */}
            <div className="border-t border-ink/10 pt-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate">
                  Координати піна (%)
                </span>
                <span className="font-mono text-xs text-ink">
                  {activeHotspot.pinX}% , {activeHotspot.pinY}%
                </span>
              </div>
            </div>

            {/* Polygon Controls */}
            <div className="border-t border-ink/10 pt-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate">
                  Точки контуру #{safePolyIdx + 1} ({activePoints.length})
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={undoLastPoint}
                    disabled={activePoints.length === 0}
                    className="inline-flex items-center gap-1 rounded-full border border-ink/15 px-2.5 py-1 font-mono text-[10px] text-ink hover:border-ink disabled:opacity-40"
                  >
                    <Undo2 className="h-3 w-3" />
                    <span>Назад</span>
                  </button>
                  <button
                    type="button"
                    onClick={clearPolygon}
                    disabled={activePoints.length === 0}
                    className="inline-flex items-center gap-1 rounded-full border border-ink/15 px-2.5 py-1 font-mono text-[10px] text-red-700 hover:border-red-400 disabled:opacity-40"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>Очистити</span>
                  </button>
                </div>
              </div>

              <div className="mt-3 max-h-48 space-y-1.5 overflow-y-auto pr-1">
                {activePoints.map(([px, py], idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-lg border border-ink/10 bg-canvas px-3 py-1.5 font-mono text-xs"
                  >
                    <span className="text-slate">
                      #{idx + 1} · [{Math.round(px)}, {Math.round(py)}]
                    </span>
                    <button
                      type="button"
                      onClick={() => removePointAt(idx)}
                      className="text-slate hover:text-red-700"
                      aria-label={`Видалити вершину ${idx + 1}`}
                    >
                      ×
                    </button>
                  </div>
                ))}
                {activePoints.length === 0 && (
                  <p className="font-mono text-xs text-slate/70">
                    Немає точок — клікніть по мапі, щоб окреслити контур #{safePolyIdx + 1}.
                  </p>
                )}
              </div>
            </div>

            {/* Live SVG String Output */}
            <div className="border-t border-ink/10 pt-4">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate">
                SVG points контуру #{safePolyIdx + 1} ({currentVariant.width}×{currentVariant.height})
              </span>
              <pre className="mt-2 max-h-24 overflow-auto rounded-xl border border-ink/10 bg-surface p-3 font-mono text-[11px] text-ink">
                {pointsToSvgString(activePoints) || '—'}
              </pre>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
