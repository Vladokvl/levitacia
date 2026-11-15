'use client';

import React, { useEffect, useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ATMOSPHERE_ITEMS } from '@/data/resortData';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export function AtmosphereSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('.atm-card');
      gsap.fromTo(
        cards,
        { y: 32, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 78%',
            once: true,
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="atmosphere"
      ref={sectionRef}
      className="relative w-full border-t border-ink/10 bg-surface py-16 text-ink sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
        {/* Header */}
        <div className="mb-10 flex flex-col justify-between gap-4 md:mb-14 md:flex-row md:items-end">
          <h2 className="font-sans text-3xl font-light tracking-[-0.02em] text-ink sm:text-5xl">
            Атмосфера & SPA
          </h2>
        </div>

        {/* Asymmetric Editorial Bento Grid */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-12 md:gap-6">
          {ATMOSPHERE_ITEMS.map((item, idx) => {
            const spanClass =
              idx === 0 || idx === 3 ? 'md:col-span-7' : 'md:col-span-5';
            const aspectClass =
              idx === 0 || idx === 3
                ? 'aspect-[4/5] sm:aspect-[16/10] md:aspect-auto md:h-[380px] lg:h-[440px]'
                : 'aspect-[4/5] sm:aspect-[4/4] md:aspect-auto md:h-[380px] lg:h-[440px]';

            return (
              <article
                key={item.id}
                className={`atm-card group relative overflow-hidden rounded-2xl border border-ink/10 bg-obsidian ${spanClass}`}
              >
                <div className={`relative h-full w-full overflow-hidden ${aspectClass}`}>
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 58vw"
                    className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-obsidian/40 to-transparent" />

                  <div className="absolute inset-x-0 bottom-0 z-10 p-5 sm:p-7">
                    <h3 className="font-sans text-xl font-normal tracking-[-0.01em] text-white sm:text-2xl">
                      {item.title}
                    </h3>
                    <p className="mt-2 max-w-lg text-xs leading-relaxed text-white/80 sm:text-[13px]">
                      {item.description}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
