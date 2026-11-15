'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { LevitaciaWordmark } from '@/components/brand/LevitaciaWordmark';
import { RESORT_LINKS } from '@/data/resortData';
import { useLenis } from '@/context/LenisContext';

const NAV_ITEMS = [
  { label: 'Проживання', href: '#stays' },
  { label: 'Мапа', href: '#territory-map' },
  { label: 'Атмосфера & SPA', href: '#atmosphere' },
  { label: 'Локація', href: '#location' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastYRef = useRef(0);
  const { lenis } = useLenis();

  useEffect(() => {
    lastYRef.current = Math.max(window.scrollY, 0);

    const onScroll = () => {
      const y = Math.max(window.scrollY, 0);
      setScrolled(y > 36);

      if (y <= 36) {
        setHidden(false);
        lastYRef.current = y;
        return;
      }

      const delta = y - lastYRef.current;
      if (Math.abs(delta) < 6) return;

      if (delta > 0 && y > 96) {
        setHidden(true);
      } else if (delta < 0) {
        setHidden(false);
      }

      lastYRef.current = y;
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleAnchor = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const target = document.querySelector(href);
    if (!target) return;
    if (lenis) {
      lenis.scrollTo(target as HTMLElement, { duration: 1.2 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ease-out will-change-transform ${
        hidden ? '-translate-y-full pointer-events-none' : 'translate-y-0'
      } ${
        scrolled
          ? 'border-b border-ink/10 bg-white/85 py-3 text-ink backdrop-blur-xl'
          : 'bg-gradient-to-b from-obsidian/55 via-obsidian/20 to-transparent py-4 text-white sm:py-5'
      }`}
    >
      <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 sm:px-8 lg:px-12">
        <a
          href="#hero-section"
          onClick={(e) => handleAnchor(e, '#hero-section')}
          className="group flex items-center text-current transition-opacity hover:opacity-80"
          aria-label="levitacia — на початок"
        >
          <LevitaciaWordmark className="h-5 w-auto sm:h-6" />
        </a>

        <nav className="hidden items-center gap-8 md:flex">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleAnchor(e, item.href)}
              className={`text-[11px] font-medium uppercase tracking-[0.18em] transition-colors ${
                scrolled
                  ? 'text-ink/75 hover:text-bronze-dark'
                  : 'text-white/90 hover:text-white'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <a
          href={RESORT_LINKS.bookMeNow}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full border border-ink/20 bg-white/85 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-ink backdrop-blur-md transition-colors hover:border-ink hover:bg-ink hover:text-white"
        >
          <span>Обрати дати</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>
    </header>
  );
}
