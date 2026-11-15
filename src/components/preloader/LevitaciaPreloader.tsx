'use client';

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { LevitaciaWordmark } from '@/components/brand/LevitaciaWordmark';
import { useLenis } from '@/context/LenisContext';

interface LevitaciaPreloaderProps {
  onRevealStart: () => void;
}

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export function LevitaciaPreloader({ onRevealStart }: LevitaciaPreloaderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const logoWrapRef = useRef<HTMLDivElement>(null);
  const { stop, start } = useLenis();
  const [done, setDone] = useState(false);

  useIsomorphicLayoutEffect(() => {
    stop();

    // Cohesive airborne cluster: clear horizontal spacing, elevated group altitude, moderated height spread & 3D tilt
    const letterLayouts = [
      { x: -14, y: -175, rx: 34, ry: -22, rz: -5 },   // 0: l
      { x: -10.5, y: -125, rx: -20, ry: 18, rz: 4 },  // 1: e
      { x: -7, y: -215, rx: 38, ry: -16, rz: -4 },    // 2: v
      { x: -3.5, y: -145, rx: 18, ry: 22, rz: 4 },    // 3: i1
      { x: 0, y: -235, rx: 40, ry: -14, rz: -3 },     // 4: t
      { x: 3.5, y: -130, rx: -22, ry: 20, rz: 4 },    // 5: a
      { x: 7, y: -200, rx: 32, ry: -20, rz: -4 },     // 6: c
      { x: 10.5, y: -150, rx: -16, ry: 16, rz: 3 },   // 7: i2
      { x: 14.5, y: -225, rx: 36, ry: -22, rz: -4 },  // 8: delta
    ];

    const activeBobs = new Map<number, gsap.core.Tween>();
    const activeLandings: gsap.core.Tween[] = [];

    const ctx = gsap.context(() => {
      const glyphEls = gsap.utils.toArray<HTMLDivElement>('.lev-glyph-3d');

      glyphEls.forEach((el) => {
        const idx = Number(el.dataset.letter ?? 0);
        const layout = letterLayouts[idx] ?? { x: 0, y: -150, rx: 30, ry: 0, rz: 0 };

        // Preserve each element's exact CSS transformOrigin (centered on that glyph)
        gsap.set(el, {
          transformPerspective: 850,
          xPercent: layout.x,
          yPercent: layout.y + 95,
          rotateX: layout.rx,
          rotateY: layout.ry,
          rotation: layout.rz,
          opacity: 0,
          filter: 'blur(16px)',
        });
      });

      const tl = gsap.timeline({
        onComplete: () => {
          start();
          setDone(true);
        },
      });

      // 1 & 2. Letters emerge sequentially bottom-to-top out of blur into wide 3D levitation
      glyphEls.forEach((el, i) => {
        const idx = Number(el.dataset.letter ?? i);
        const layout = letterLayouts[idx] ?? { x: 0, y: -150, rx: 30, ry: 0, rz: 0 };

        const appearAt = 0.05 + idx * 0.075;
        tl.to(
          el,
          {
            yPercent: layout.y,
            opacity: 1,
            filter: 'blur(0px)',
            duration: 0.48,
            ease: 'power2.out',
            onComplete: () => {
              // Calm, weightless 3D float up/down & tilt drift while remaining letters appear
              const bob = gsap.to(el, {
                yPercent: layout.y + (idx % 2 === 0 ? -32 : 28),
                rotateX: layout.rx + (idx % 2 === 0 ? 8 : -7),
                rotateY: layout.ry + (idx % 2 === 0 ? -6 : 6),
                duration: 0.62 + (idx % 3) * 0.07,
                repeat: -1,
                yoyo: true,
                ease: 'sine.inOut',
              });
              activeBobs.set(idx, bob);
            },
          },
          appearAt
        );

        // 3. Calm graceful descent after full up-down-up-down hover cycles into flat canonical line
        const landAt = 2.25 + idx * 0.065;
        tl.call(
          () => {
            activeBobs.get(idx)?.kill();
            activeBobs.delete(idx);
            const landTween = gsap.to(el, {
              xPercent: 0,
              yPercent: 0,
              rotateX: 0,
              rotateY: 0,
              rotation: 0,
              duration: 0.78,
              ease: 'power3.inOut',
              overwrite: 'auto',
            });
            activeLandings.push(landTween);
          },
          undefined,
          landAt
        );
      });

      // 4. Hold settled wordmark for ~0.6s (3.55s -> 4.15s), then scroll veil UPWARD with clouds
      tl.call(
        () => {
          onRevealStart();
        },
        undefined,
        4.15
      ).to(
        containerRef.current,
        {
          yPercent: -102,
          duration: 1.75,
          ease: 'power2.inOut',
        },
        4.15
      );
    }, containerRef);

    // Failsafe unlock if something interrupts animation
    const failsafe = setTimeout(() => {
      start();
      onRevealStart();
      setDone(true);
    }, 8000);

    return () => {
      clearTimeout(failsafe);
      activeBobs.forEach((t) => t.kill());
      activeBobs.clear();
      activeLandings.forEach((t) => t.kill());
      ctx.revert();
      start();
    };
  }, [onRevealStart, start, stop]);

  if (done) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white px-6 select-none will-change-transform"
    >
      <div ref={logoWrapRef} className="relative z-10 flex items-center justify-center">
        <LevitaciaWordmark
          animated
          className="h-10 w-auto text-ink sm:h-14 md:h-16"
        />
      </div>
    </div>
  );
}
