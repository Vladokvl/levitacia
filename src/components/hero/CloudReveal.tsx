'use client';

import React, { useEffect, useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';

interface CloudRevealProps {
  isRevealed: boolean;
}

/**
 * Bottom-to-Top Alpine Cloud Exit:
 * - Starts merged seamlessly behind the pure white Preloader (#FFFFFF whiteout + 3 flipped cloud waves covering 0..100dvh)
 * - When `isRevealed` fires in lockstep with the Preloader scrolling upward, all 3 billowing cloud layers
 *   sweep BOTTOM-TO-TOP off the top of the viewport, creating the illusion that the white preloader itself
 *   was the dense cloud ceiling parting upward to reveal Levitacia.
 */
export function CloudReveal({ isRevealed }: CloudRevealProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const whiteoutRef = useRef<HTMLDivElement>(null);
  const wave1Ref = useRef<HTMLDivElement>(null);
  const wave2Ref = useRef<HTMLDivElement>(null);
  const wave3Ref = useRef<HTMLDivElement>(null);
  const hasPlayedRef = useRef(false);

  useEffect(() => {
    if (!isRevealed || hasPlayedRef.current) return;
    hasPlayedRef.current = true;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          if (wrapRef.current) {
            wrapRef.current.style.display = 'none';
          }
        },
      });

      // 1. Clear white bridge rapidly so flipped cloud textures sit directly beneath the rising preloader
      tl.to(
        whiteoutRef.current,
        {
          opacity: 0,
          duration: 0.24,
          ease: 'power1.out',
        },
        0
      )
        // 2. Sweep all 3 billowing cloud waves BOTTOM-TO-TOP (знизу вверх) smoothly over ~2.5-3.0s
        .to(
          wave1Ref.current,
          {
            yPercent: -108,
            x: -32,
            duration: 2.45,
            ease: 'power2.inOut',
          },
          0.02
        )
        .to(
          wave2Ref.current,
          {
            yPercent: -108,
            x: 38,
            duration: 2.75,
            ease: 'power2.inOut',
          },
          0.06
        )
        .to(
          wave3Ref.current,
          {
            yPercent: -110,
            x: -22,
            duration: 3.0,
            ease: 'power2.inOut',
          },
          0.1
        )
        .to(
          wrapRef.current,
          {
            opacity: 0,
            duration: 0.42,
            ease: 'power1.out',
          },
          2.78
        );
    }, wrapRef);

    return () => ctx.revert();
  }, [isRevealed]);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[70] overflow-hidden"
    >
      {/* Wave 3: Deep bright alpine cloud mass (flipped vertically so solid white sits on top, puffs on bottom edge) */}
      <div
        ref={wave3Ref}
        className="absolute -left-[10vw] top-0 h-[155lvh] w-[120vw] will-change-transform"
      >
        <Image
          src="/media/clouds/cloud-wave-3.webp"
          alt=""
          fill
          priority
          className="-scale-y-100 object-cover object-top"
        />
      </div>

      {/* Wave 2: Surging bright cumulus billows */}
      <div
        ref={wave2Ref}
        className="absolute -left-[10vw] top-0 h-[155lvh] w-[120vw] will-change-transform"
      >
        <Image
          src="/media/clouds/cloud-wave-2.webp"
          alt=""
          fill
          priority
          className="-scale-y-100 object-cover object-top brightness-[1.03] contrast-[1.05]"
        />
      </div>

      {/* Wave 1: Foreground cloud wave */}
      <div
        ref={wave1Ref}
        className="absolute -left-[10vw] top-0 h-[155lvh] w-[120vw] will-change-transform"
      >
        <Image
          src="/media/clouds/cloud-wave-1.webp"
          alt=""
          fill
          priority
          className="-scale-y-100 object-cover object-top brightness-[1.04] contrast-[1.04]"
        />
      </div>

      {/* Brief #FFFFFF bridge merging seamlessly with the rising Preloader */}
      <div ref={whiteoutRef} className="absolute inset-0 bg-white opacity-100" />
    </div>
  );
}
