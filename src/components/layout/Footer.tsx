'use client';

import React from 'react';
import { ArrowUpRight, Instagram, MapPin } from 'lucide-react';
import { LevitaciaWordmark } from '@/components/brand/LevitaciaWordmark';
import { RESORT_LINKS, RESORT_META } from '@/data/resortData';

export function Footer() {
  return (
    <footer className="border-t border-ink/10 bg-white py-12 text-ink sm:py-16">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div>
            <LevitaciaWordmark className="h-7 w-auto text-ink" />
            <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.18em] text-slate">
              {RESORT_META.locationShort} · {RESORT_META.altitude} · {RESORT_META.coordinatesDms}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={RESORT_LINKS.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-ink/15 px-4 py-2.5 text-xs text-ink/85 transition-colors hover:border-bronze-dark hover:text-bronze-dark"
            >
              <Instagram className="h-3.5 w-3.5" />
              <span>@levitacia.ua</span>
            </a>

            <a
              href={RESORT_LINKS.googleMaps}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-ink/15 px-4 py-2.5 text-xs text-ink/85 transition-colors hover:border-bronze-dark hover:text-bronze-dark"
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>Google Maps</span>
            </a>

            <a
              href={RESORT_LINKS.bookMeNow}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-bronze-dark"
            >
              <span>Забронювати</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-2 border-t border-ink/10 pt-6 font-mono text-[10px] uppercase tracking-[0.16em] text-slate/80 sm:flex-row">
          <span>© 2026 levĭtaciΔ · Усі права захищено</span>
          <span>Яблуниця · Івано-Франківська область</span>
        </div>
      </div>
    </footer>
  );
}
