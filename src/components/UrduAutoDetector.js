'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export default function UrduAutoDetector() {
  const pathname = usePathname();
  const isAdmin = pathname && pathname.startsWith('/admin');

  useEffect(() => {
    if (isAdmin) {
      console.log('UrduAutoDetector: disabled on admin pages');
      return;
    }

    const urduRegex = /[\u0600-\u06FF]/;

    const applyNastaliq = (root) => {
      if (!root) return;
      
      const walker = document.createTreeWalker(
        root,
        NodeFilter.SHOW_TEXT,
        null,
        false
      );

      let node;
      const parentsToUpdate = new Set();

      while ((node = walker.nextNode())) {
        if (urduRegex.test(node.nodeValue)) {
          const parent = node.parentElement;
          if (
            parent && 
            !parent.classList.contains('nastaliq') && 
            parent.tagName !== 'SCRIPT' && 
            parent.tagName !== 'STYLE' && 
            parent.tagName !== 'TEXTAREA' && 
            parent.tagName !== 'INPUT'
          ) {
            parentsToUpdate.add(parent);
          }
        }
      }

      parentsToUpdate.forEach(el => {
        el.classList.add('nastaliq');
      });
    };

    // Run initially on the document body
    applyNastaliq(document.body);

    // Watch for dynamic DOM changes (e.g., page transitions, state updates, database fetches)
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === 'childList') {
          mutation.addedNodes.forEach(node => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              applyNastaliq(node);
            } else if (node.nodeType === Node.TEXT_NODE && urduRegex.test(node.nodeValue)) {
              const parent = node.parentElement;
              if (
                parent && 
                !parent.classList.contains('nastaliq') && 
                parent.tagName !== 'SCRIPT' && 
                parent.tagName !== 'STYLE'
              ) {
                parent.classList.add('nastaliq');
              }
            }
          });
        } else if (mutation.type === 'characterData') {
          // If a text node changes to contain Urdu (e.g. Spotify now-playing title update)
          const node = mutation.target;
          if (urduRegex.test(node.nodeValue)) {
            const parent = node.parentElement;
            if (
              parent && 
              !parent.classList.contains('nastaliq') && 
              parent.tagName !== 'SCRIPT' && 
              parent.tagName !== 'STYLE'
            ) {
              parent.classList.add('nastaliq');
            }
          }
        }
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true
    });

    return () => observer.disconnect();
  }, [isAdmin]);

  return null;
}
