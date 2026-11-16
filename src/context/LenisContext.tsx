'use client';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
}

interface LenisContextValue {
  lenis: Lenis | null;
  stop: () => void;
  start: () => void;
}

const noop = () => undefined;

const LenisContext = createContext<LenisContextValue>({
  lenis: null,
  stop: noop,
  start: noop,
});

export function LenisProvider({ children }: { children: React.ReactNode }) {
  const [lenisInstance, setLenisInstance] = useState<Lenis | null>(null);

  useEffect(() => {
    document.documentElement.style.scrollBehavior = 'auto';

    const isTouch =
      window.innerWidth <= 899 ||
      window.matchMedia('(hover: none)').matches ||
      window.matchMedia('(pointer: coarse)').matches;

    const lenis = new Lenis({
      autoRaf: false,
      lerp: isTouch ? 0.16 : 0.145,
      wheelMultiplier: 1.05,
      touchMultiplier: 1.15,
      smoothWheel: true,
      syncTouch: false,
      prevent: (node: HTMLElement) => {
        if (!node) return false;
        if (typeof node.hasAttribute === 'function' && node.hasAttribute('data-lenis-prevent')) {
          return true;
        }
        if (typeof node.closest === 'function') {
          return Boolean(
            node.closest('[data-lenis-prevent]') ||
              node.closest('[role="dialog"]') ||
              node.closest('[aria-modal="true"]')
          );
        }
        return false;
      },
    });

    setLenisInstance(lenis);

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    let lastWidth = window.innerWidth;
    const onResize = () => {
      lenis.resize();
      if (window.innerWidth !== lastWidth) {
        lastWidth = window.innerWidth;
        ScrollTrigger.refresh();
      }
    };
    window.addEventListener('resize', onResize);

    const refreshTimer = setTimeout(() => {
      lenis.resize();
      ScrollTrigger.refresh();
    }, 350);

    return () => {
      clearTimeout(refreshTimer);
      window.removeEventListener('resize', onResize);
      gsap.ticker.remove(tick);
      lenis.destroy();
      setLenisInstance(null);
      document.documentElement.style.scrollBehavior = '';
    };
  }, []);

  const value = useMemo<LenisContextValue>(
    () => ({
      lenis: lenisInstance,
      stop: () => {
        if (typeof lenisInstance?.stop === 'function') lenisInstance.stop();
      },
      start: () => {
        if (typeof lenisInstance?.start === 'function') lenisInstance.start();
      },
    }),
    [lenisInstance]
  );

  return <LenisContext.Provider value={value}>{children}</LenisContext.Provider>;
}

export function useLenis() {
  return useContext(LenisContext);
}
