'use client';

import { useEffect, useRef } from 'react';

/**
 * HeroQuoteTypewriter — Zeigarnik effect applied to the hero quote.
 *
 * The first part of the sentence types in character by character.
 * The final 3 words ("& THE WAYFARERS.") are shown at very low opacity,
 * never fully resolving — leaving a cognitive itch the user can't scratch.
 */
export default function HeroQuoteTypewriter() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Split: main revealed text + the fading tail
    const MAIN_TEXT = 'YOU ARE THE WAY ';
    const TAIL_TEXT = '& THE WAYFARERS.';

    const mainSpan = container.querySelector('.hq-main');
    const tailSpan = container.querySelector('.hq-tail');
    if (!mainSpan || !tailSpan) return;

    // Start typing after logo animation delay (1.8s)
    let timeout;
    let index = 0;
    mainSpan.textContent = '';

    const type = () => {
      if (index <= MAIN_TEXT.length) {
        mainSpan.textContent = MAIN_TEXT.slice(0, index);
        index++;
        timeout = setTimeout(type, 52);
      } else {
        // Reveal tail at low opacity after typing completes
        tailSpan.style.opacity = '0.22';
        tailSpan.style.transition = 'opacity 2s ease';
      }
    };

    const startDelay = setTimeout(type, 1800);

    return () => {
      clearTimeout(startDelay);
      clearTimeout(timeout);
    };
  }, []);

  return (
    <p className="hero-quote" ref={containerRef} aria-label="You are the way & the wayfarers.">
      <span className="hq-main"></span>
      <span
        className="hq-tail"
        style={{ opacity: 0, transition: 'none' }}
        aria-hidden="true"
      >
        &amp; THE WAYFARERS.
      </span>
    </p>
  );
}
