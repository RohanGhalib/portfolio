'use client';
 
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Image from 'next/image';

export default function HeaderAccent() {
  const pathname = usePathname();
  const [isHome, setIsHome] = useState(false);
  const [customHeight, setCustomHeight] = useState(null);

  useEffect(() => {
    const isHomepage = pathname === '/';
    setIsHome(isHomepage);

    if (!isHomepage) {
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
  }, [pathname]);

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
        style={{ objectFit: 'cover', objectPosition: 'center', pointerEvents: 'none', zIndex: -1 }}
      />
    </div>
  );
}


