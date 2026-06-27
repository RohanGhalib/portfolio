'use client';

import { useEffect, useRef } from 'react';

/**
 * HeroSpotlight — applies a maroon radial glow that follows the cursor
 * within the hero section only (chiaroscuro effect from the research).
 */
export default function HeroSpotlight({ sectionRef }) {
  const overlayRef = useRef(null);

  useEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay) return;

    const handleMouseMove = (e) => {
      const section = sectionRef?.current;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      overlay.style.background = `radial-gradient(ellipse 55% 45% at ${x}% ${y}%, rgba(129,1,0,0.09) 0%, transparent 70%)`;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [sectionRef]);

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 1,
        transition: 'background 0.08s ease-out',
        borderRadius: 'inherit',
      }}
    />
  );
}
