'use client';

import { useRef } from 'react';
import Image from 'next/image';
import HeroSpotlight from './HeroSpotlight';
import HeroQuoteTypewriter from './HeroQuoteTypewriter';

/**
 * HeroClient — client wrapper for the hero section.
 * Combines:
 *   - HeroSpotlight (chiaroscuro radial cursor glow)
 *   - HeroQuoteTypewriter (Zeigarnik partially-resolved quote)
 *   - data-magnetic on the logo container
 */
export default function HeroClient() {
  const sectionRef = useRef(null);

  return (
    <section className="hero-section" ref={sectionRef}>
      <HeroSpotlight sectionRef={sectionRef} />
      <div className="hero-content">
        <div className="calligraphy-logo-container" data-magnetic>
          <Image
            src="/logo.svg"
            alt="Rohan Ghalib"
            width={900}
            height={400}
            className="calligraphy-logo"
            priority
          />
        </div>
        <HeroQuoteTypewriter />
      </div>
    </section>
  );
}
