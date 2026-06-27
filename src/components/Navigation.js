'use client';

import { useState, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import './Navigation.css';

// Helper function to convert RGB to HSL
function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;

  if (max === min) {
    h = s = 0; // achromatic
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return { h: h * 360, s: s * 100, l: l * 100 };
}

// Function to extract the dominant vibrant color from album artwork
function getAccentColorFromImage(imageUrl, callback) {
  if (!imageUrl || imageUrl.startsWith('/')) {
    callback('#630000');
    return;
  }

  const img = new Image();
  img.crossOrigin = 'Anonymous';
  img.src = imageUrl;

  img.onload = () => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 50;
      canvas.height = 50;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        callback('#121212');
        return;
      }
      ctx.drawImage(img, 0, 0, 50, 50);
      const imgData = ctx.getImageData(0, 0, 50, 50).data;

      let bestColor = null;
      let maxScore = -1;

      for (let i = 0; i < imgData.length; i += 4) {
        const r = imgData[i];
        const g = imgData[i + 1];
        const b = imgData[i + 2];
        const a = imgData[i + 3];

        if (a < 200) continue; // Skip semi-transparent pixels

        const hsl = rgbToHsl(r, g, b);
        
        if (hsl.l < 10 || hsl.l > 90 || hsl.s < 15) continue;

        let score = (hsl.s / 100) * (1 - Math.abs(hsl.l - 50) / 55);

        if (hsl.h >= 30 && hsl.h <= 70) {
          score *= 0.2;
        }

        if (hsl.h <= 25 || hsl.h >= 340) {
          score *= 1.4;
        }
        if (hsl.h >= 200 && hsl.h <= 280) {
          score *= 1.2;
        }

        if (score > maxScore) {
          maxScore = score;
          bestColor = hsl;
        }
      }

      if (bestColor) {
        const finalS = Math.min(Math.max(bestColor.s * 1.3, 70), 95); 
        let finalL;
        if (bestColor.h <= 25 || bestColor.h >= 340) {
          finalL = Math.min(Math.max(bestColor.l * 0.35, 20), 30);
        } else if ((bestColor.h > 190 && bestColor.h < 255)) {
          finalL = Math.min(Math.max(bestColor.l * 0.25, 15), 22);
        } else {
          finalL = Math.min(Math.max(bestColor.l * 0.22, 12), 18);
        }

        callback(`hsl(${Math.round(bestColor.h)}, ${Math.round(finalS)}%, ${Math.round(finalL)}%)`);
      } else {
        callback('#121212');
      }
    } catch (e) {
      console.error('Error extracting color:', e);
      callback('#121212');
    }
  };

  img.onerror = () => {
    callback('#121212');
  };
}

export default function Navigation() {
  const pathname = usePathname();
  const [isNavigating, setIsNavigating] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // Set navigating to false when pathname changes
  useEffect(() => {
    setIsNavigating(false);
  }, [pathname]);

  // Intercept click events to detect page navigation
  useEffect(() => {
    const handleLinkClick = (e) => {
      let target = e.target;
      while (target && target.parentNode) {
        if (target.tagName === 'A') break;
        target = target.parentNode;
      }

      if (!target || target.tagName !== 'A') return;

      const href = target.getAttribute('href');
      if (!href) return;

      if (
        href.startsWith('http') || 
        href.startsWith('//') || 
        href.startsWith('mailto:') || 
        href.startsWith('tel:') || 
        href.startsWith('#') ||
        target.target === '_blank' ||
        e.metaKey || 
        e.ctrlKey || 
        e.shiftKey || 
        e.altKey || 
        e.button !== 0
      ) {
        return;
      }

      try {
        const targetUrl = new URL(href, window.location.href);
        const currentUrl = new URL(window.location.href);

        if (
          targetUrl.origin === currentUrl.origin && 
          targetUrl.pathname !== currentUrl.pathname
        ) {
          setIsNavigating(true);
        }
      } catch (err) {
        // Ignore
      }
    };

    document.addEventListener('click', handleLinkClick);
    return () => {
      document.removeEventListener('click', handleLinkClick);
    };
  }, []);

  // Listen for global loading/processing events
  useEffect(() => {
    const handleProcessing = (e) => {
      if (e.detail && typeof e.detail.loading === 'boolean') {
        setIsProcessing(e.detail.loading);
      }
    };
    window.addEventListener('app-loading', handleProcessing);
    return () => {
      window.removeEventListener('app-loading', handleProcessing);
    };
  }, []);

  const isLoading = isNavigating || isProcessing;

  const [song, setSong] = useState({
    title: "Nothing Playing",
    artist: "Strings",
    albumArt: "/sajnicover.png",
    spotifyUrl: "",
    isPlaying: false,
    wasListening: false
  });
  
  const [displaySong, setDisplaySong] = useState({
    title: "Nothing Playing",
    artist: "Strings",
    albumArt: "/sajnicover.png",
    prevAlbumArt: null,
    isFading: false,
    spotifyUrl: "",
    isPlaying: false,
    wasListening: false
  });

  const [discSpinning, setDiscSpinning] = useState(false);
  const [discDull, setDiscDull] = useState(true);
  const prevSongRef = useRef(song);

  const [extractedColor, setExtractedColor] = useState("#630000"); // Sajni Maroon
  const [isOpen, setIsOpen] = useState(false);
  const [showDisc, setShowDisc] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [isDisliked, setIsDisliked] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Close mobile menu if window resizes to desktop width
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768) {
        setIsMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Fetch loop to monitor Spotify API now-playing state (Live Mode only)
  useEffect(() => {
    let interval = null;

    const fetchNowPlaying = async () => {
      // Don't poll if page is hidden to save client resources and bandwidth
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
        return;
      }

      try {
        const res = await fetch(`/api/now-playing?t=${Date.now()}`);
        if (!res.ok) return;
        const data = await res.json();
        
        if (data && (data.isPlaying || data.wasListening)) {
          setSong({
            title: data.title,
            artist: data.artist,
            albumArt: data.albumImageUrl || "/sajnicover.png",
            spotifyUrl: data.songUrl || "https://open.spotify.com",
            isPlaying: data.isPlaying,
            wasListening: data.wasListening
          });
        } else {
          setSong({
            title: "Nothing Playing",
            artist: "Strings",
            albumArt: "/sajnicover.png",
            spotifyUrl: "",
            isPlaying: false,
            wasListening: false
          });
        }
      } catch (err) {
        console.error("Failed to fetch now-playing state:", err);
      }
    };

    // Initial fetch
    fetchNowPlaying();

    const startPolling = () => {
      if (interval) clearInterval(interval);
      // Poll at 5s if open OR if we have an active/historical song (to detect play/pause toggle instantly).
      // Poll at 15s ONLY when completely offline/idle.
      const hasTrack = song.isPlaying || song.wasListening;
      const intervalTime = (isOpen || hasTrack) ? 5000 : 15000;
      interval = setInterval(fetchNowPlaying, intervalTime);
    };

    startPolling();

    // Listen for tab focus/visibility changes to pause/resume polling dynamically
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        fetchNowPlaying();
        startPolling();
      } else {
        if (interval) {
          clearInterval(interval);
          interval = null;
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      if (interval) clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isOpen, song.isPlaying, song.wasListening]);

  // Monitor song metadata changes
  useEffect(() => {
    const prevSong = prevSongRef.current;
    prevSongRef.current = song; // Update ref for next render

    const hasTrack = song.isPlaying || song.wasListening;

    if (hasTrack) {
      // 1. Cross-fade logic for album cover
      if (song.albumArt && song.albumArt !== prevSong.albumArt) {
        setDisplaySong({
          ...song,
          prevAlbumArt: prevSong.albumArt,
          isFading: true
        });
        const fadeTimeout = setTimeout(() => {
          setDisplaySong(prev => ({
            ...prev,
            prevAlbumArt: null,
            isFading: false
          }));
        }, 800);
        
        getAccentColorFromImage(song.albumArt, (color) => {
          setExtractedColor(color);
        });

        return () => clearTimeout(fadeTimeout);
      } else {
        setDisplaySong(song);
        getAccentColorFromImage(song.albumArt, (color) => {
          setExtractedColor(color);
        });
      }

      // Static visibility
      if (!isOpen) {
        setShowDisc(true);
      }
    } else {
      // Completely stopped/no track
      setIsOpen(false);
      setShowDisc(false);
      setDiscSpinning(false);
      setDiscDull(true);
      setDisplaySong(song);
      setExtractedColor("#630000");
    }
  }, [song]);

  // Handle play/pause transition animations (isolated from metadata changes)
  useEffect(() => {
    const hasTrack = song.isPlaying || song.wasListening;
    if (!hasTrack) return;

    if (song.isPlaying) {
      // Shifting from Paused/Offline to Playing (Cold Start)
      setDiscDull(false);

      const spinTimeout = setTimeout(() => {
        setDiscSpinning(true);
      }, 200);

      const openTimeout = setTimeout(() => {
        setIsOpen(true);
        setShowDisc(false);
      }, 750); // Snappy but visible traction stagger

      return () => {
        clearTimeout(spinTimeout);
        clearTimeout(openTimeout);
      };
    } else {
      // Shifting from Playing to Paused (Staggered Stop)
      setIsOpen(false);

      const stopTimeout = setTimeout(() => {
        setDiscSpinning(false);
        setDiscDull(true);
      }, 450); // Matches the drawer slide-up transition duration

      return () => clearTimeout(stopTimeout);
    }
  }, [song.isPlaying]);

  const handleTransitionEnd = (e) => {
    if (e.propertyName === 'transform' && e.target === e.currentTarget) {
      if (!isOpen) {
        if (displaySong.isPlaying || displaySong.wasListening) {
          setShowDisc(true);
        }
      }
    }
  };

  return (
    <nav className="nav-container">
      <div className="nav-wrapper">
        {/* Main Navbar Pill */}
        <div className={`nav-pill ${isMenuOpen ? 'menu-open' : ''}`}>
          <div className="nav-pill-header">
            <div className={`nav-brand ${isLoading ? 'loading' : ''}`}>
              <Link href="/" onClick={() => setIsMenuOpen(false)}>
                rohan
                <span className="brand-dot-wrapper">
                  <span className="brand-dot">.</span>
                  <span className="brand-dot extra-dot">.</span>
                  <span className="brand-dot extra-dot">.</span>
                </span>
              </Link>
            </div>
            
            <div className="nav-pill-right">
              {/* Spotify Disc toggle */}
              <button 
                className={`spotify-disc-wrapper ${showDisc ? 'visible' : ''}`}
                onClick={() => {
                  setIsOpen(true);
                  setShowDisc(false);
                  setIsMenuOpen(false); // Close mobile links menu if opening drawer
                }}
                title="Open Spotify Widget"
                aria-label="Open Spotify status"
              >
                <div className={`spotify-disc-art-container ${discSpinning ? 'spinning' : ''} ${discDull ? 'dull' : ''}`}>
                  {displaySong.prevAlbumArt && (
                    <img 
                      src={displaySong.prevAlbumArt} 
                      className={`spotify-disc-art prev ${displaySong.isFading ? 'fade-out' : ''}`} 
                      alt="" 
                    />
                  )}
                  <img 
                    src={displaySong.albumArt || "/sajnicover.png"} 
                    className={`spotify-disc-art current ${displaySong.isFading ? 'fade-in' : ''}`} 
                    alt="Spotify playing"
                  />
                  <span className="spotify-disc-hole"></span>
                </div>
              </button>

              {/* Hamburger Menu Toggle Button */}
              <button 
                className={`nav-menu-toggle ${isMenuOpen ? 'open' : ''}`}
                onClick={() => {
                  setIsMenuOpen(!isMenuOpen);
                  if (isOpen) {
                    setIsOpen(false); // Draw back widget into disc
                  }
                }}
                title="Toggle Navigation Menu"
                aria-label="Toggle Navigation Menu"
              >
                <span></span>
                <span></span>
                <span></span>
              </button>
            </div>
          </div>

          <div className="nav-links">
            <Link href="/" onClick={() => setIsMenuOpen(false)}>home</Link>
            <Link href="/about" onClick={() => setIsMenuOpen(false)}>about</Link>
            <Link href="/projects" onClick={() => setIsMenuOpen(false)}>work</Link>
            <Link href="/design" onClick={() => setIsMenuOpen(false)}>design</Link>
            <Link href="/articles" onClick={() => setIsMenuOpen(false)}>articles</Link>
          </div>
        </div>

        {/* Overflow Container */}
        <div className="spotify-drawer-container">
          {/* Pull-down Spotify Drawer */}
          <div 
            className={`spotify-drawer ${isOpen ? 'open' : ''}`}
            onClick={() => setIsOpen(false)}
            onTransitionEnd={handleTransitionEnd}
            style={{ backgroundColor: extractedColor }}
            title="Click background to close"
          >
            <div className="spotify-drawer-content" onClick={(e) => {
              // Let clicks bubble up to close the drawer, except for interactive buttons
            }}>
              {/* Left: Song Info */}
              <div className="spotify-left">
                <div className="spotify-drawer-disc-wrapper">
                  <div className={`spotify-drawer-disc-art-container ${discSpinning ? 'spinning' : ''} ${discDull ? 'dull' : ''}`}>
                    {displaySong.prevAlbumArt && (
                      <img 
                        src={displaySong.prevAlbumArt} 
                        className={`spotify-disc-art prev ${displaySong.isFading ? 'fade-out' : ''}`} 
                        alt="" 
                      />
                    )}
                    <img 
                      src={displaySong.albumArt || "/sajnicover.png"} 
                      className={`spotify-disc-art current ${displaySong.isFading ? 'fade-in' : ''}`} 
                      alt={displaySong.title} 
                    />
                    <span className="spotify-drawer-disc-hole"></span>
                  </div>
                </div>
                <div className="spotify-song-info" style={{ width: '100%' }}>
                  <span className="spotify-label">
                    {displaySong.isPlaying ? 'listening to' : 'was listening to'}
                  </span>
                  <span className="spotify-title">{displaySong.title} - {displaySong.artist}</span>
                </div>
              </div>

              {/* Right: Actions */}
              <div className="spotify-right">
                {/* Like/Dislike Buttons (Live Mode Only) */}
                <button 
                  className={`spotify-btn ${isLiked ? 'liked' : ''}`} 
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsLiked(!isLiked);
                    if (isDisliked) setIsDisliked(false);
                  }}
                  aria-label="Like song"
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill={isLiked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
                  </svg>
                </button>
                <button 
                  className={`spotify-btn ${isDisliked ? 'isDisliked' : ''}`} 
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsDisliked(!isDisliked);
                    if (isLiked) setIsLiked(false);
                  }}
                  aria-label="Dislike song"
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill={isDisliked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zm7-13h3a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-3" />
                  </svg>
                </button>

                {/* Spotify Logo Link */}
                <a 
                  href={displaySong.spotifyUrl} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="spotify-link-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                  }}
                  title="Play on Spotify"
                >
                  <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor">
                    <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm4.586 14.424c-.18.295-.565.387-.86.207-2.377-1.454-5.37-1.783-8.894-.982-.336.075-.668-.135-.744-.47-.077-.336.135-.668.47-.743 3.856-.88 7.15-.5 9.822 1.136.295.178.387.563.206.861zm1.225-2.72c-.227.367-.707.487-1.074.26-2.72-1.672-6.87-2.157-10.082-1.182-.413.125-.85-.107-.975-.52-.125-.413.107-.85.52-.975 3.678-1.117 8.25-.57 11.35 1.335.368.226.488.707.26 1.074zm.107-2.847C14.528 8.7 9.07 8.52 5.9 9.482c-.495.15-1.02-.13-1.17-.625-.15-.496.13-1.02.625-1.17 3.66-1.11 9.68-.9 13.56 1.402.446.265.59.84.327 1.286-.264.445-.84.59-1.285.327z"/>
                  </svg>
                </a>
              </div>
            </div>

            {/* Collapse indicator arrow */}
            <div className="spotify-drawer-arrow">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="18 15 12 9 6 15"></polyline>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
