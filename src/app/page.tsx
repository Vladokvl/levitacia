'use client';

import React, { useCallback, useState } from 'react';
import { LevitaciaPreloader } from '@/components/preloader/LevitaciaPreloader';
import { Navbar } from '@/components/layout/Navbar';
import { HeroSection } from '@/components/hero/HeroSection';
import { OurStaysSection } from '@/components/stays/OurStaysSection';
import { TerritoryMapSection } from '@/components/map/TerritoryMapSection';
import { AtmosphereSection } from '@/components/atmosphere/AtmosphereSection';
import { LocationSection } from '@/components/location/LocationSection';
import { Footer } from '@/components/layout/Footer';

export default function HomePage() {
  const [cloudsRevealed, setCloudsRevealed] = useState(false);

  const handleRevealStart = useCallback(() => {
    setCloudsRevealed(true);
  }, []);

  return (
    <main className="relative min-h-screen overflow-x-clip bg-canvas text-ink">
      <LevitaciaPreloader onRevealStart={handleRevealStart} />

      <Navbar />

      <HeroSection cloudsRevealed={cloudsRevealed} />

      <OurStaysSection />

      <TerritoryMapSection />

      <AtmosphereSection />

      <LocationSection />

      <Footer />
    </main>
  );
}
