'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STAYS_DATA } from '@/data/resortData';
import { StayGlassCard } from './StayGlassCard';
import { StaggeredBackdropWipe } from './StaggeredBackdropWipe';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
}

/**
 * "OUR STAYS" Section modeled after White Desert's "OUR CAMPS":
 * 1. Pinned 100svh viewport
 * 2. Intro panel ("НАШІ ОБ'ЄКТИ") -> 3-column staggered vertical wipe reveals second Carpathian backdrop
 * 3. Horizontal scrub through 3 Liquid-Glass stay cards
 * 4. Concluding atmospheric quote panel
 */
export function OurStaysSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const introTextRef = useRef<HTMLDivElement>(null);
  const introBgRef = useRef<HTMLDivElement>(null);
  const maskRefs = useRef<(HTMLDivElement | null)[]>([]);
  const counterRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mask2Ref = useRef<HTMLDivElement>(null);
  const counter2Ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      const getScrollAmount = () => Math.max(track.scrollWidth - section.clientWidth, 0);

      const masks = [2, 1, 0]
        .map((i) => maskRefs.current[i])
        .filter(Boolean) as HTMLDivElement[];
      const counters = [2, 1, 0]
        .map((i) => counterRefs.current[i])
        .filter(Boolean) as HTMLDivElement[];

      const mask2 = mask2Ref.current;
      const counter2 = counter2Ref.current;

      if (masks.length === 3 && counters.length === 3) {
        gsap.set(masks, { xPercent: 101, x: 0 });
        gsap.set(counters, { xPercent: -101, x: 0 });
      }
      if (mask2 && counter2) {
        gsap.set(mask2, { xPercent: 101, x: 0 });
        gsap.set(counter2, { xPercent: -101, x: 0 });
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${Math.max(getScrollAmount() * 1.15, window.innerHeight * 2.4)}`,
          pin: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // Phase A: Gentle intro parallax & 3-column staggered vertical wipe (0.0 -> 0.29)
      if (!prefersReduced && introTextRef.current) {
        tl.to(
          introTextRef.current,
          {
            opacity: 0.15,
            y: -28,
            duration: 0.2,
            ease: 'power2.out',
          },
          0
        );
      }

      // Staggered 3 vertical strips sliding open right-to-left via counter-translate pair
      if (masks.length === 3 && counters.length === 3) {
        tl.fromTo(
          masks,
          { xPercent: 101, x: 0 },
          {
            xPercent: 0,
            x: 0,
            duration: 0.2,
            stagger: 0.035,
            ease: 'power2.inOut',
          },
          0.02
        );
        tl.fromTo(
          counters,
          { xPercent: -101, x: 0 },
          {
            xPercent: 0,
            x: 0,
            duration: 0.2,
            stagger: 0.035,
            ease: 'power2.inOut',
          },
          0.02
        );
      }

      // Subtle scale drift on intro backdrop
      if (!prefersReduced && introBgRef.current) {
        tl.to(
          introBgRef.current,
          {
            scale: 1.06,
            duration: 0.35,
            ease: 'none',
          },
          0
        );
      }

      // Phase B: Horizontal scrub across all panels (0.08 -> 1.0)
      tl.to(
        track,
        {
          x: () => -getScrollAmount(),
          ease: 'none',
          duration: 0.92,
        },
        0.08
      );

      // Phase C: Second full-viewport transition sliding right-to-left (0.58 -> 0.80)
      if (mask2 && counter2) {
        tl.fromTo(
          mask2,
          { xPercent: 101, x: 0 },
          {
            xPercent: 0,
            x: 0,
            duration: 0.22,
            ease: 'power2.inOut',
          },
          0.58
        );
        tl.fromTo(
          counter2,
          { xPercent: -101, x: 0 },
          {
            xPercent: 0,
            x: 0,
            duration: 0.22,
            ease: 'power2.inOut',
          },
          0.58
        );
      }
    }, section);

    const refreshRaf = requestAnimationFrame(() => ScrollTrigger.refresh());
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', onLoad);

    return () => {
      cancelAnimationFrame(refreshRaf);
      window.removeEventListener('load', onLoad);
      ctx.revert();
    };
  }, []);

  return (
      <section
        id="stays"
        ref={sectionRef}
        onScroll={(e) => {
          if (e.currentTarget.scrollLeft !== 0) {
            e.currentTarget.scrollLeft = 0;
          }
        }}
        className="h-lvh-screen relative min-h-[620px] w-full overflow-hidden bg-obsidian select-none"
      >
        {/* Full-screen backdrop transitions */}
        <StaggeredBackdropWipe
          maskRefs={maskRefs}
          counterRefs={counterRefs}
          mask2Ref={mask2Ref}
          counter2Ref={counter2Ref}
          introBgRef={introBgRef}
        />

        {/* Horizontal track pinned to viewport */}
        <div
          ref={trackRef}
          className="relative z-30 flex h-full w-max items-center will-change-transform"
        >
          {/* PANEL 0: Pure White Desert Minimal Title */}
          <div className="relative flex h-full w-[100vw] shrink-0 items-center justify-center px-6 text-center">
            <div ref={introTextRef} className="relative flex w-full max-w-5xl flex-col items-center">
              <h2 className="font-sans text-4xl font-light uppercase tracking-[0.18em] text-ivory sm:text-6xl lg:text-[92px] lg:leading-[0.95]">
                Наше проживання
              </h2>
            </div>
          </div>

          {/* PANELS 1-3: Liquid-Glass Stay Cards */}
          {STAYS_DATA.map((stay) => (
            <div
              key={stay.id}
              className="flex h-full w-[100vw] shrink-0 items-center justify-center px-4 sm:w-[78vw] lg:w-[58vw]"
            >
              <StayGlassCard stay={stay} />
            </div>
          ))}

          {/* PANEL 4: Concluding Minimal Quote */}
          <div className="flex h-full w-[100vw] shrink-0 items-center justify-center px-6 sm:px-12">
            <div className="max-w-3xl text-center">
              <p className="font-sans text-xl font-light leading-snug tracking-[-0.01em] text-ivory sm:text-3xl lg:text-[40px]">
                «1 100 метрів тиші, де зранку за вікном лише смереки, туман і Карпати»
              </p>
              <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.28em] text-bronze-light">
                levĭtaciΔ · Яблуниця
              </p>
            </div>
          </div>
        </div>
      </section>
  );
}
