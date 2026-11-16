'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { RESORT_LINKS, RESORT_META } from '@/data/resortData';
import { useLenis } from '@/context/LenisContext';
import { CloudReveal } from './CloudReveal';

interface HeroSectionProps {
  cloudsRevealed: boolean;
}

const HERO_PLAYBACK_RATE = 1.4;

export function HeroSection({ cloudsRevealed }: HeroSectionProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hasPlayedOnceRef = useRef(false);
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const { lenis } = useLenis();

  useEffect(() => {
    const isMobileViewport = window.matchMedia('(max-width: 767px)').matches;
    setVideoSrc(
      isMobileViewport
        ? '/media/hero/levitacia-hero-mobile.mp4'
        : '/media/hero/levitacia-hero.mp4'
    );
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !videoSrc) return;
    video.muted = true;
    video.defaultMuted = true;
    video.playbackRate = HERO_PLAYBACK_RATE;
    video.load();
    // Pre-prime first frame while behind whiteout/clouds without playing prematurely
    video.pause();
  }, [videoSrc]);

  useEffect(() => {
    if (!cloudsRevealed || hasPlayedOnceRef.current) return;
    hasPlayedOnceRef.current = true;
    const video = videoRef.current;
    if (!video) return;

    try {
      video.currentTime = 0;
    } catch {
      // Ignore if metadata not ready yet
    }
    video.playbackRate = HERO_PLAYBACK_RATE;
    const p = video.play();
    if (p !== undefined) {
      p.then(() => {
        if (videoRef.current) {
          videoRef.current.playbackRate = HERO_PLAYBACK_RATE;
        }
      }).catch(() => {
        // Fallback poster image remains visible if autoplay is restricted
      });
    }
  }, [cloudsRevealed]);

  const scrollToStays = () => {
    const target = document.getElementById('stays');
    if (!target) return;
    if (lenis) {
      lenis.scrollTo(target, { duration: 1.25 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
      <section
        id="hero-section"
        className="h-lvh-screen relative flex min-h-[620px] w-full overflow-hidden bg-obsidian text-white"
      >
        {/* Reversed cloud exit curtain (Whiteout -> billowing clouds descending off screen) */}
        <CloudReveal isRevealed={cloudsRevealed} />

        {/* Full-bleed hero video locked to 100lvh so mobile URL-bar collapse never zooms video */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          <video
            ref={videoRef}
            src={videoSrc ?? undefined}
            muted
            loop
            playsInline
            preload="auto"
            poster="/media/hero/hero-poster.webp"
            onLoadedMetadata={(e) => {
              e.currentTarget.playbackRate = HERO_PLAYBACK_RATE;
            }}
            onPlay={(e) => {
              e.currentTarget.playbackRate = HERO_PLAYBACK_RATE;
            }}
            className="h-full w-full object-cover object-center lg:object-[50%_56%]"
          />

          {/* Subtle contrast scrims preserving open sky/architecture while grounding white typography */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-ink/75 via-ink/25 to-transparent lg:inset-0 lg:h-auto lg:bg-gradient-to-tr lg:from-obsidian/75 lg:via-obsidian/20 lg:to-transparent" />
        </div>

        {/* Main layout container: Mobile svh fits cleanly above bottom browser bar, Desktop full lvh */}
        <div className="h-svh-screen lg:h-lvh-screen relative z-10 mx-auto flex min-h-[580px] w-full max-w-[1440px] flex-col px-5 pb-9 pt-[196px] sm:px-8 sm:pt-48 lg:justify-end lg:px-12 lg:pb-16 lg:pt-32">
          <div className="flex w-full max-w-xl flex-1 flex-col items-center justify-between self-center text-center text-white lg:max-w-2xl lg:flex-none lg:items-start lg:justify-end lg:self-start lg:text-left">
            <div>
              <h1 className="font-sans text-[34px] font-normal leading-[1.06] tracking-[-0.025em] text-white drop-shadow-[0_2px_14px_rgba(0,0,0,0.45)] sm:text-5xl lg:text-[62px] lg:leading-[1.04]">
                Тиша у повітрі{' '}
                <span className="font-medium text-white">
                  над Карпатами
                </span>
              </h1>

              <p className="mx-auto mt-2.5 max-w-[300px] text-[13px] font-normal leading-relaxed text-white/95 drop-shadow-[0_1px_10px_rgba(0,0,0,0.5)] sm:mt-4 sm:max-w-sm lg:mx-0 lg:max-w-md lg:text-sm">
                Приватний комплекс відпочинку за {RESORT_META.bukovelDrive}.
              </p>
            </div>

            {/* Compact CTA Row */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:mt-7 sm:gap-3 lg:mt-8 lg:justify-start">
              <a
                href={RESORT_LINKS.bookMeNow}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-ink transition-colors hover:bg-bronze hover:text-white active:scale-[0.98]"
              >
                <span>Обрати дати</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>

              <button
                type="button"
                onClick={scrollToStays}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/35 bg-white/15 px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-white backdrop-blur-md transition-colors hover:border-white/65 hover:bg-white/25 active:scale-[0.98]"
              >
                <span>Наше проживання</span>
                <ArrowDown className="h-3 w-3 text-bronze-light" />
              </button>
            </div>
          </div>
        </div>
      </section>
  );
}
