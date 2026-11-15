'use client';

import React from 'react';
import { ArrowUpRight, Car, MapPin, Mountain } from 'lucide-react';
import { RESORT_LINKS, RESORT_META } from '@/data/resortData';

export function LocationSection() {
  return (
    <section
      id="location"
      className="relative w-full border-t border-ink/10 bg-canvas py-16 text-ink sm:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-8 rounded-3xl border border-ink/10 bg-surface p-6 sm:p-10 lg:grid-cols-12 lg:items-center lg:gap-12 lg:p-14">
          {/* Left details */}
          <div className="lg:col-span-7">
            <h2 className="font-sans text-3xl font-light tracking-[-0.02em] text-ink sm:text-5xl">
              с. Яблуниця,{' '}
              <span className="font-normal text-bronze-dark">1 100 м н.р.м.</span>
            </h2>
            <p className="mt-3 max-w-lg text-xs leading-relaxed text-slate sm:text-sm">
              Івано-Франківська область · 7–15 хв до витягів Буковеля.
            </p>

            <div className="mt-7 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              <div className="rounded-2xl border border-ink/10 bg-white p-4">
                <Mountain className="h-4 w-4 text-bronze-dark" />
                <div className="mt-2.5 font-mono text-sm font-medium text-ink">1 100 м</div>
                <div className="mt-0.5 text-xs text-slate">Висота над рівнем моря</div>
              </div>
              <div className="rounded-2xl border border-ink/10 bg-white p-4">
                <Car className="h-4 w-4 text-bronze-dark" />
                <div className="mt-2.5 font-mono text-sm font-medium text-ink">7–15 хв</div>
                <div className="mt-0.5 text-xs text-slate">До витягів Буковеля</div>
              </div>
              <div className="rounded-2xl border border-ink/10 bg-white p-4">
                <MapPin className="h-4 w-4 text-bronze-dark" />
                <div className="mt-2.5 font-mono text-xs font-medium text-ink">
                  {RESORT_META.coordinatesDms}
                </div>
                <div className="mt-0.5 text-xs text-slate">GPS-координати</div>
              </div>
            </div>
          </div>

          {/* Right action card */}
          <div className="flex flex-col justify-between gap-5 rounded-2xl border border-ink/10 bg-white p-6 sm:p-8 lg:col-span-5">
            <div>
              <h3 className="font-sans text-xl font-normal tracking-[-0.01em] text-ink sm:text-2xl">
                Вільні дати та бронювання
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate sm:text-[13px]">
                Актуальна наявність будинків та куполів у календарі BookMeNow.
              </p>
            </div>

            <div className="flex flex-col gap-2.5">
              <a
                href={RESORT_LINKS.bookMeNow}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-[11px] font-medium uppercase tracking-[0.16em] text-white transition-colors hover:bg-bronze-dark"
              >
                <span>Обрати дати</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>

              <a
                href={RESORT_LINKS.googleMaps}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-ink/20 bg-transparent px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-ink transition-colors hover:border-ink hover:bg-surface"
              >
                <MapPin className="h-3.5 w-3.5 text-bronze-dark" />
                <span>Google Maps</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
