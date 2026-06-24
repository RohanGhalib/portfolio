'use client';
 
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Image from 'next/image';

export default function HeaderAccent() {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const [customHeight, setCustomHeight] = useState(null);
  const [bgLoaded, setBgLoaded] = useState(false);

  useEffect(() => {
    // If homepage, we wait for both background image load and hero height resolution.
    // If not homepage, background image load is enough to trigger transition.
    const ready = isHome ? (bgLoaded && customHeight !== null) : bgLoaded;
    
    if (ready) {
      document.body.classList.add('hero-bg-loaded');
    } else {
      document.body.classList.remove('hero-bg-loaded');
    }
  }, [bgLoaded, customHeight, isHome]);

  useEffect(() => {
    if (!isHome) {
      setCustomHeight(null);
      return;
    }

    let resizeObserver = null;
    let bodyObserver = null;

    const startObservingHero = (heroEl) => {
      if (resizeObserver) {
        resizeObserver.disconnect();
      }

      resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          // Use offsetHeight to capture the full border-box height of the hero
          const height = entry.target.offsetHeight;
          if (height > 0) {
            setCustomHeight(`${height}px`);
          }
        }
      });

      resizeObserver.observe(heroEl);

      // Set initial height if it already has dimensions
      if (heroEl.offsetHeight > 0) {
        setCustomHeight(`${heroEl.offsetHeight}px`);
      }
    };

    const checkForHero = () => {
      const hero = document.querySelector('.hero-section');
      if (hero) {
        startObservingHero(hero);
        return true;
      }
      return false;
    };

    // 1. Check if it's already there
    const found = checkForHero();

    // 2. If it's not in the DOM yet, observe the body until it is added
    if (!found) {
      bodyObserver = new MutationObserver(() => {
        if (checkForHero()) {
          if (bodyObserver) {
            bodyObserver.disconnect();
            bodyObserver = null;
          }
        }
      });
      bodyObserver.observe(document.body, {
        childList: true,
        subtree: true,
      });
    }

    return () => {
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      if (bodyObserver) {
        bodyObserver.disconnect();
      }
    };
  }, [isHome, pathname]);

  const style = customHeight ? { height: customHeight } : {};

  return (
    <div 
      className={`global-header-accent ${isHome ? 'is-home' : ''}`} 
      style={style}
    >
      <Image
        src="/bgmaroon.png"
        alt=""
        fill
        sizes="100vw"
        priority
        quality={80}
        onLoad={() => setBgLoaded(true)}
        style={{ objectFit: 'cover', objectPosition: 'center', pointerEvents: 'none', zIndex: -1 }}
      />
    </div>
  );
}


