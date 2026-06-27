'use client';

import { useEffect, useRef } from 'react';

/**
 * CursorAura — Magnetic Custom Cursor with Psychological Identity Imprinting
 *
 * Implements:
 *  - Custom cursor (cotton dot, spring-following)
 *  - Magnetic pull on [data-magnetic] elements
 *  - Name-trail: faint "R G" initials appear when cursor moves fast
 *  - Text hover expansion (reading-lens mode)
 *  - Touch/mobile: renders nothing
 */
export default function CursorAura() {
  const cursorRef = useRef(null);
  const trailContainerRef = useRef(null);
  const mousePos = useRef({ x: -200, y: -200 });
  const cursorPos = useRef({ x: -200, y: -200 });
  const lastMousePos = useRef({ x: -200, y: -200 });
  const rafRef = useRef(null);
  const magneticTargetRef = useRef(null);
  const magneticOffsetRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    // Only activate on fine-pointer (desktop) devices
    if (!window.matchMedia('(pointer: fine)').matches) return;

    const cursor = cursorRef.current;
    const trailContainer = trailContainerRef.current;
    if (!cursor || !trailContainer) return;

    // --- Mouse tracking ---
    const onMouseMove = (e) => {
      lastMousePos.current = { ...mousePos.current };
      mousePos.current = { x: e.clientX, y: e.clientY };

      // Velocity for name-trail trigger
      const dx = mousePos.current.x - lastMousePos.current.x;
      const dy = mousePos.current.y - lastMousePos.current.y;
      const speed = Math.sqrt(dx * dx + dy * dy);

      if (speed > 14) {
        spawnTrailFragment(e.clientX, e.clientY);
      }

      // Magnetic: find closest data-magnetic element
      const magneticEls = document.querySelectorAll('[data-magnetic]');
      let closestEl = null;
      let closestDist = Infinity;

      magneticEls.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dist = Math.sqrt(
          (e.clientX - cx) ** 2 + (e.clientY - cy) ** 2
        );
        const threshold = Math.max(rect.width, rect.height) * 0.75;
        if (dist < threshold && dist < closestDist) {
          closestDist = dist;
          closestEl = el;
        }
      });

      if (closestEl) {
        const rect = closestEl.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        // Pull element toward cursor (max 18px)
        const pullX = (e.clientX - cx) * 0.28;
        const pullY = (e.clientY - cy) * 0.28;
        const clampedX = Math.max(-18, Math.min(18, pullX));
        const clampedY = Math.max(-18, Math.min(18, pullY));
        if (magneticTargetRef.current !== closestEl) {
          // Reset previous
          if (magneticTargetRef.current) {
            magneticTargetRef.current.style.transform = '';
            magneticTargetRef.current.style.transition = 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
          }
          magneticTargetRef.current = closestEl;
        }
        closestEl.style.transform = `translate(${clampedX}px, ${clampedY}px)`;
        closestEl.style.transition = 'transform 0.1s ease-out';
      } else {
        if (magneticTargetRef.current) {
          magneticTargetRef.current.style.transform = '';
          magneticTargetRef.current.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
          magneticTargetRef.current = null;
        }
      }
    };

    // --- Hover states: text vs default ---
    const onMouseOver = (e) => {
      if (!cursor) return;
      const el = e.target;
      const tag = el.tagName.toLowerCase();
      const isText = ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'span', 'li'].includes(tag);
      const isInteractive = ['a', 'button', 'input', 'textarea', 'select', 'label'].includes(tag) ||
        el.closest('[data-magnetic]') ||
        el.closest('a') ||
        el.closest('button');

      if (isInteractive) {
        cursor.classList.add('cursor--hover-interactive');
        cursor.classList.remove('cursor--hover-text');
      } else if (isText) {
        cursor.classList.add('cursor--hover-text');
        cursor.classList.remove('cursor--hover-interactive');
      } else {
        cursor.classList.remove('cursor--hover-interactive', 'cursor--hover-text');
      }
    };

    // --- Spring animation loop ---
    const LERP = 0.12;
    const animate = () => {
      cursorPos.current.x += (mousePos.current.x - cursorPos.current.x) * LERP;
      cursorPos.current.y += (mousePos.current.y - cursorPos.current.y) * LERP;

      if (cursor) {
        cursor.style.left = `${cursorPos.current.x}px`;
        cursor.style.top = `${cursorPos.current.y}px`;
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    // --- Name-trail spawner ---
    const INITIALS = ['R', 'G'];
    let trailIndex = 0;

    const spawnTrailFragment = (x, y) => {
      // Throttle to one fragment per 80ms max
      const now = Date.now();
      if (spawnTrailFragment._lastTime && now - spawnTrailFragment._lastTime < 80) return;
      spawnTrailFragment._lastTime = now;

      const el = document.createElement('span');
      el.textContent = INITIALS[trailIndex % INITIALS.length];
      trailIndex++;

      el.style.cssText = `
        position: fixed;
        left: ${x + (Math.random() * 12 - 6)}px;
        top: ${y + (Math.random() * 12 - 6)}px;
        font-family: "Apple Garamond", "Garamond", serif;
        font-style: italic;
        font-size: 9px;
        color: var(--maroon);
        opacity: 0.18;
        pointer-events: none;
        z-index: 99998;
        user-select: none;
        transform: translate(-50%, -50%);
        transition: opacity 1.2s ease-out, transform 1.2s ease-out;
        will-change: opacity, transform;
      `;

      trailContainer.appendChild(el);

      // Animate out
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          el.style.opacity = '0';
          el.style.transform = `translate(-50%, -200%) scale(0.5)`;
        });
      });

      setTimeout(() => {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 1300);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseover', onMouseOver, { passive: true });
    rafRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseover', onMouseOver);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <>
      {/* Trail container */}
      <div
        ref={trailContainerRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 99998,
          overflow: 'hidden',
        }}
      />

      {/* Main cursor dot */}
      <div
        ref={cursorRef}
        aria-hidden="true"
        className="cursor-aura"
      />

      <style>{`
        @media (pointer: fine) {
          .cursor-aura {
            position: fixed;
            width: 10px;
            height: 10px;
            border-radius: 50%;
            background-color: var(--cotton);
            border: 1.5px solid var(--maroon);
            pointer-events: none;
            z-index: 99999;
            transform: translate(-50%, -50%);
            will-change: left, top, width, height, opacity;
            transition:
              width 0.25s cubic-bezier(0.16, 1, 0.3, 1),
              height 0.25s cubic-bezier(0.16, 1, 0.3, 1),
              opacity 0.25s ease,
              background-color 0.25s ease,
              border-color 0.25s ease;
            mix-blend-mode: multiply;
          }

          .cursor-aura.cursor--hover-interactive {
            width: 28px;
            height: 28px;
            background-color: var(--maroon);
            border-color: var(--maroon);
            opacity: 0.5;
          }

          .cursor-aura.cursor--hover-text {
            width: 3px;
            height: 24px;
            border-radius: 2px;
            background-color: var(--maroon);
            border-color: var(--maroon);
            opacity: 0.7;
          }
        }

        @media (pointer: coarse) {
          .cursor-aura {
            display: none;
          }
        }
      `}</style>
    </>
  );
}
