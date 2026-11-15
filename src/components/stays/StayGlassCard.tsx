'use client';

import React from 'react';
import Image from 'next/image';
import { StayItem } from '@/data/resortData';

interface StayGlassCardProps {
  stay: StayItem;
}

export function StayGlassCard({ stay }: StayGlassCardProps) {
  return (
    <article className="liquid-glass-bezel group block w-[86vw] max-w-[390px] p-2.5 sm:w-[70vw] sm:max-w-[540px] sm:p-3.5 lg:w-[46vw] lg:max-w-[660px] lg:p-4">
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg bg-pine lg:aspect-[4/3]">
        <Image
          src={stay.image}
          alt={stay.name}
          fill
          sizes="(max-width: 1024px) 86vw, 46vw"
          className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />

        {/* Bottom-weighted gradient keeps top architecture crisp while grounding white text over bright domes */}
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian/95 via-obsidian/55 to-obsidian/10" />

        {/* Repositioned lower-center minimalist content */}
        <div className="relative z-10 flex h-full flex-col items-center justify-end px-6 pb-7 pt-20 text-center sm:px-10 sm:pb-10">
          <h3 className="font-sans text-2xl font-light uppercase tracking-[0.14em] text-ivory drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)] sm:text-3xl lg:text-[34px]">
            {stay.name}
          </h3>
          <p className="mt-2.5 max-w-[92%] text-xs font-light leading-relaxed text-ivory/90 drop-shadow-[0_1px_8px_rgba(0,0,0,0.5)] sm:max-w-[80%] sm:text-[13px]">
            {stay.description}
          </p>

          <button
            type="button"
            className="mt-5 inline-flex items-center border-b border-white/35 pb-1 text-[10px] font-normal uppercase tracking-[0.22em] text-ivory/90 transition-colors hover:border-white hover:text-white"
          >
            Дізнатися більше
          </button>
        </div>
      </div>
    </article>
  );
}
