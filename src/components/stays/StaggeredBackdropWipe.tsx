'use client';

import React from 'react';
import Image from 'next/image';

interface StaggeredBackdropWipeProps {
  maskRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
  counterRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
  mask2Ref: React.RefObject<HTMLDivElement | null>;
  counter2Ref: React.RefObject<HTMLDivElement | null>;
  introBgRef: React.RefObject<HTMLDivElement | null>;
}

const COLUMNS = [
  {
    colIdx: 0,
    left: '0%',
    width: 'calc(100% / 3 + 2px)',
    innerLeft: '0px',
  },
  {
    colIdx: 1,
    left: 'calc(100% / 3 - 1px)',
    width: 'calc(100% / 3 + 2px)',
    innerLeft: 'calc(-100cqw / 3 + 1px)',
  },
  {
    colIdx: 2,
    left: 'calc(200% / 3 - 1px)',
    width: 'calc(100% / 3 + 2px)',
    innerLeft: 'calc(-200cqw / 3 + 1px)',
  },
] as const;

/**
 * Dual Backdrop Transitions modeled on White Desert:
 * - Wipe 1 (z-20): 3 invisible vertical columns sliding right-to-left (xPercent 101->0) to reveal `backdrop-main.webp`
 * - Wipe 2 (z-[25]): Single full-viewport curtain sliding right-to-left (xPercent 101->0) to reveal `chan-wood.webp`
 */
export function StaggeredBackdropWipe({
  maskRefs,
  counterRefs,
  mask2Ref,
  counter2Ref,
  introBgRef,
}: StaggeredBackdropWipeProps) {
  return (
    <div
      style={{ containerType: 'inline-size' }}
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-obsidian"
    >
      {/* Base Backdrop A (Moody mountain intro panorama) */}
      <div ref={introBgRef} className="absolute inset-0 will-change-transform">
        <Image
          src="/media/stays/backdrop-intro.webp"
          alt="Карпати Яблуниця панорама"
          fill
          sizes="100vw"
          className="object-cover object-center brightness-[0.68] contrast-[1.06]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-obsidian/55 via-obsidian/20 to-obsidian/70" />
      </div>

      {/* Wipe 1: Backdrop B revealed right-to-left through 3 seamless 100cqw vertical curtains */}
      {COLUMNS.map(({ colIdx, left, width, innerLeft }) => (
        <div
          key={`wipe1-${colIdx}`}
          style={{ left, width }}
          className="absolute inset-y-0 z-20 overflow-hidden"
        >
          {/* Curtain sliding open right-to-left (xPercent: 101 -> 0) */}
          <div
            ref={(el) => {
              maskRefs.current[colIdx] = el;
            }}
            style={{ transform: 'translate3d(101%, 0, 0)' }}
            className="absolute inset-0 overflow-hidden will-change-transform"
          >
            {/* Counter-moving wrapper (xPercent: -101 -> 0) keeps backdrop pixel-locked */}
            <div
              ref={(el) => {
                counterRefs.current[colIdx] = el;
              }}
              style={{ transform: 'translate3d(-101%, 0, 0)' }}
              className="absolute inset-0 will-change-transform"
            >
              <div
                style={{ left: innerLeft, width: '100cqw' }}
                className="relative h-full"
              >
                <Image
                  src="/media/stays/backdrop-main.webp"
                  alt="Панорама куполів і Карпат"
                  fill
                  sizes="100vw"
                  className="object-cover object-center brightness-[0.74] contrast-[1.06]"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-obsidian/45 via-obsidian/15 to-obsidian/65" />
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Wipe 2: Single full-viewport backdrop C sliding right-to-left */}
      <div className="absolute inset-0 z-[25] overflow-hidden">
        <div
          ref={mask2Ref}
          style={{ transform: 'translate3d(101%, 0, 0)' }}
          className="absolute inset-0 overflow-hidden will-change-transform"
        >
          <div
            ref={counter2Ref}
            style={{ transform: 'translate3d(-101%, 0, 0)' }}
            className="relative h-full w-full will-change-transform"
          >
            <Image
              src="/media/atmosphere/chan-wood.webp"
              alt="Вечірня панорама відпочинку в Карпатах"
              fill
              sizes="100vw"
              className="object-cover object-center brightness-[0.65] contrast-[1.06]"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-obsidian/55 via-obsidian/20 to-obsidian/70" />
          </div>
        </div>
      </div>
    </div>
  );
}
