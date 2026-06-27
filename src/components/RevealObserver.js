'use client';

import { useEffect } from 'react';

/**
 * RevealObserver — mounts a single IntersectionObserver for all
 * `.reveal-on-scroll` elements, adding `.is-revealed` when they enter the
 * viewport. Mounted once in layout.js so it works across all pages.
 */
export default function RevealObserver() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            // Unobserve after reveal — no need to toggle back
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    const attachObserver = () => {
      document.querySelectorAll('.reveal-on-scroll').forEach((el) => {
        observer.observe(el);
      });
    };

    // Initial attach
    attachObserver();

    // Re-attach on route changes (Next.js client navigation updates the DOM)
    // MutationObserver watches for new .reveal-on-scroll nodes
    const mutationObs = new MutationObserver(() => {
      document.querySelectorAll('.reveal-on-scroll:not(.is-revealed)').forEach((el) => {
        observer.observe(el);
      });
    });

    mutationObs.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutationObs.disconnect();
    };
  }, []);

  return null;
}
