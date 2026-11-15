'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import {
  MAP_HOTSPOTS_CONFIG,
  MapVariantConfig,
  pointsToSvgString,
} from '@/data/mapHotspots';
import { STAYS_DATA, StayItem } from '@/data/resortData';

interface MapStageProps {
  config: MapVariantConfig;
  aspectClass: string;
  sizes: string;
  displayedId: StayItem['id'];
  onHoverChange: (id: StayItem['id'] | null) => void;
  onSelect: (id: StayItem['id']) => void;
}

function MapStage({
  config,
  aspectClass,
  sizes,
  displayedId,
  onHoverChange,
  onSelect,
}: MapStageProps) {
  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-ink/10 bg-surface ${aspectClass}`}
    >
      <Image
        src={config.image}
        alt="Аерозйомка території Levitacia, Філософія Гір та Premium Bubbles"
        fill
        sizes={sizes}
        className="object-cover object-center"
      />

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/30 via-transparent to-obsidian/10" />

      <svg
        viewBox={`0 0 ${config.width} ${config.height}`}
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 z-10 h-full w-full"
        role="group"
        aria-label="Інтерактивні зони комплексу Levitacia"
      >
        {config.hotspots.map((spot) => {
          const isActive = displayedId === spot.stayId;
          return spot.polygons.map((poly, polyIdx) => {
            if (poly.length === 0) return null;
            return (
              <polygon
                key={`${spot.stayId}-poly-${polyIdx}`}
                points={pointsToSvgString(poly)}
                onMouseEnter={() => onHoverChange(spot.stayId)}
                onMouseLeave={() => onHoverChange(null)}
                onClick={() => onSelect(spot.stayId)}
                className="cursor-pointer transition-all duration-300"
                fill={isActive ? 'rgba(200, 162, 122, 0.24)' : 'rgba(200, 162, 122, 0.04)'}
                stroke={isActive ? '#DFC19E' : 'rgba(244, 241, 234, 0.45)'}
                strokeWidth={isActive ? 3.5 : 1.8}
                strokeDasharray={isActive ? undefined : '7 5'}
              />
            );
          });
        })}
      </svg>

      {config.hotspots.map((spot) => {
        const stay = STAYS_DATA.find((s) => s.id === spot.stayId)!;
        const isActive = displayedId === spot.stayId;

        return (
          <button
            key={spot.stayId}
            type="button"
            style={{ left: `${spot.pinX}%`, top: `${spot.pinY}%` }}
            onMouseEnter={() => onHoverChange(spot.stayId)}
            onMouseLeave={() => onHoverChange(null)}
            onClick={() => onSelect(spot.stayId)}
            aria-label={`Обрати ${stay.name}`}
            className={`group absolute z-20 -translate-x-1/2 -translate-y-1/2 transition-transform duration-300 ${
              isActive ? 'scale-105 z-30' : 'hover:scale-105'
            }`}
          >
            <span
              className={`relative inline-flex items-center whitespace-nowrap rounded-full border px-3 py-1 font-sans text-[10px] font-medium uppercase tracking-[0.1em] backdrop-blur-md transition-colors sm:px-3.5 sm:py-1.5 ${
                isActive
                  ? 'border-bronze-light bg-ink text-white shadow-sm'
                  : 'border-white/60 bg-white/90 text-ink hover:border-ink hover:bg-white'
              }`}
            >
              {spot.shortLabel}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function TerritoryMapSection() {
  const [activeId, setActiveId] = useState<StayItem['id']>('levitacia');
  const [hoveredId, setHoveredId] = useState<StayItem['id'] | null>(null);

  const displayedId = hoveredId ?? activeId;
  const displayedStay = STAYS_DATA.find((s) => s.id === displayedId) ?? STAYS_DATA[0];

  return (
    <section
      id="territory-map"
      className="relative w-full bg-canvas py-16 text-ink sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
        {/* Section Header + Unified Responsive Segmented Selector */}
        <div className="mb-6 flex flex-col justify-between gap-4 md:mb-8 md:flex-row md:items-end">
          <h2 className="font-sans text-3xl font-light tracking-[-0.02em] text-ink sm:text-5xl">
            Мапа території
          </h2>

          <div
            role="tablist"
            aria-label="Оберіть об’єкт на мапі"
            className="flex w-full items-center justify-between gap-1 rounded-full border border-ink/10 bg-surface/80 p-1 md:inline-flex md:w-auto"
          >
            {STAYS_DATA.map((stay) => {
              const isSelected = activeId === stay.id;
              return (
                <button
                  key={stay.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveId(stay.id)}
                  className={`flex-1 whitespace-nowrap rounded-full px-2 py-2 text-center font-sans text-[10px] font-medium uppercase tracking-[0.03em] transition-all sm:px-4 sm:py-2 sm:text-[11px] sm:tracking-[0.12em] md:flex-initial ${
                    isSelected
                      ? 'bg-ink text-white shadow-sm'
                      : 'text-ink/70 hover:text-ink'
                  }`}
                >
                  {stay.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dedicated 16:9 Desktop Aerial Map */}
        <div className="hidden lg:block">
          <MapStage
            config={MAP_HOTSPOTS_CONFIG.desktop}
            aspectClass="aspect-[16/9]"
            sizes="(max-width: 1440px) 100vw, 1344px"
            displayedId={displayedId}
            onHoverChange={setHoveredId}
            onSelect={setActiveId}
          />
        </div>

        {/* Dedicated 9:16 Mobile Aerial Map */}
        <div className="lg:hidden">
          <MapStage
            config={MAP_HOTSPOTS_CONFIG.mobile}
            aspectClass="aspect-[9/16] max-h-[75dvh] mx-auto max-w-[430px]"
            sizes="(max-width: 640px) 100vw, 430px"
            displayedId={displayedId}
            onHoverChange={setHoveredId}
            onSelect={setActiveId}
          />
        </div>

        {/* Selected Object Property Card below map */}
        <div className="mt-5 overflow-hidden rounded-2xl border border-ink/10 bg-white p-5 sm:mt-6 sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-7">
            <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl border border-ink/10 sm:w-48">
              <Image
                src={displayedStay.image}
                alt={displayedStay.name}
                fill
                sizes="(max-width: 640px) 100vw, 192px"
                className="object-cover"
              />
            </div>

            <div className="flex min-w-0 flex-1 flex-col justify-between gap-4 lg:flex-row lg:items-center lg:gap-8">
              <div className="min-w-0 flex-1">
                <h3 className="font-sans text-2xl font-light uppercase tracking-[0.06em] text-ink">
                  {displayedStay.name}
                </h3>
                <p className="mt-2 max-w-2xl text-xs leading-relaxed text-slate sm:text-sm">
                  {displayedStay.description}
                </p>
              </div>

              <div className="flex shrink-0 items-center justify-end border-t border-ink/10 pt-4 lg:border-t-0 lg:pt-0">
                <a
                  href={displayedStay.bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-white transition-colors hover:bg-bronze-dark"
                >
                  <span>Обрати дати</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
