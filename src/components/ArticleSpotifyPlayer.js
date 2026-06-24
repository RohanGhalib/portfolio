'use client';

import { useState, useEffect, useRef } from 'react';
import './ArticleSpotifyPlayer.css';

// Helper: Convert RGB to HSL
function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;

  if (max === min) {
    h = s = 0;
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

// Helper: Extract dominant vibrant accent color from album artwork
function getAccentColorFromImage(imageUrl, callback) {
  if (!imageUrl || imageUrl.startsWith('/')) {
    callback('#630000'); // default maroon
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
        callback('#1A1A1A');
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

        if (a < 200) continue;

        const hsl = rgbToHsl(r, g, b);
        if (hsl.l < 10 || hsl.l > 90 || hsl.s < 15) continue;

        let score = (hsl.s / 100) * (1 - Math.abs(hsl.l - 50) / 55);
        if (hsl.h >= 30 && hsl.h <= 70) score *= 0.2;
        if (hsl.h <= 25 || hsl.h >= 340) score *= 1.4;
        if (hsl.h >= 200 && hsl.h <= 280) score *= 1.2;

        if (score > maxScore) {
          maxScore = score;
          bestColor = hsl;
        }
      }

      if (bestColor) {
        // Enforce dark theme readability: keep saturation high, make background dark
        const finalS = Math.min(Math.max(bestColor.s * 1.2, 60), 85);
        const finalL = Math.min(Math.max(bestColor.l * 0.25, 12), 18); // Dark background base
        callback(`hsl(${Math.round(bestColor.h)}, ${Math.round(finalS)}%, ${Math.round(finalL)}%)`);
      } else {
        callback('#121212');
      }
    } catch (e) {
      callback('#121212');
    }
  };

  img.onerror = () => {
    callback('#121212');
  };
}

// Waveform bar heights (percentage of container height) to draw an organic Instagram-like audio spectrum
const WAVE_BARS = [
  25, 35, 50, 40, 25, 30, 55, 70, 85, 95, 
  80, 60, 45, 35, 50, 70, 90, 100, 85, 65, 
  55, 45, 30, 45, 65, 75, 60, 45, 30, 20, 
  35, 50, 40, 25, 30, 45, 35, 20, 15
];

// Helper: Format milliseconds into m:ss
function formatTime(ms) {
  if (!ms || isNaN(ms)) return '0:00';
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
}

export default function ArticleSpotifyPlayer({ trackId, audioUrl }) {
  const [track, setTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState({ position: 0, duration: 0 });
  const [accentColor, setAccentColor] = useState('#1E1E1E');
  const waveformRef = useRef(null);
  const audioRef = useRef(null);

  // Fetch track metadata
  useEffect(() => {
    if (!trackId) return;

    let active = true;

    const loadTrackData = async () => {
      try {
        const res = await fetch(`/api/spotify-track?id=${trackId}`);
        if (!res.ok) return;
        const data = await res.json();
        
        if (!active) return;

        setTrack({
          id: trackId,
          title: data.title,
          artist: data.artist,
          albumArt: data.albumImageUrl,
          spotifyUrl: data.spotifyUrl,
          durationMs: data.durationMs
        });

        getAccentColorFromImage(data.albumImageUrl, (color) => {
          if (active) setAccentColor(color);
        });

      } catch (err) {
        console.error("Failed to load track metadata:", err);
      }
    };

    loadTrackData();

    return () => {
      active = false;
    };
  }, [trackId]);

  // Reset playback state if track or audioUrl changes
  useEffect(() => {
    setIsPlaying(false);
    setProgress({ position: 0, duration: 0 });
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, [trackId, audioUrl]);

  const handlePlayPause = () => {
    if (!audioUrl || !audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch(err => {
        console.error("Audio playback failed:", err);
      });
    }
  };

  const handleSeek = (e) => {
    if (!audioUrl || !progress.duration || !waveformRef.current || !audioRef.current) return;

    const rect = waveformRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, clickX / rect.width));
    const newPositionMs = percentage * progress.duration;

    audioRef.current.currentTime = newPositionMs / 1000;
    setProgress(prev => ({ ...prev, position: newPositionMs }));
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setProgress(prev => ({
        ...prev,
        position: audioRef.current.currentTime * 1000
      }));
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setProgress(prev => ({
        ...prev,
        duration: audioRef.current.duration * 1000
      }));
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
    setProgress(prev => ({
      ...prev,
      position: 0
    }));
  };

  if (!trackId || !track) return null;

  const durationToShow = progress.duration || track.durationMs || 180000;
  const progressRatio = durationToShow ? progress.position / durationToShow : 0;

  return (
    <div className="article-player-outer">
      {/* HTML5 Audio element */}
      <audio
        ref={audioRef}
        src={audioUrl || undefined}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleEnded}
        preload="metadata"
      />

      <div 
        className="article-player-card" 
        style={{ 
          backgroundColor: accentColor,
          borderColor: `rgba(255, 255, 255, 0.08)`
        }}
      >
        {/* Dynamic gradient-masked card background */}
        <div 
          className="player-card-bg"
          style={{ backgroundImage: `url(${track.albumArt})` }}
        ></div>

        <div className="player-body">

          {/* Song Information */}
          <div className="player-info-section">
            <span className="player-label-badge">Theme Song</span>
            <h4 className="player-track-title">{track.title}</h4>
            <span className="player-track-artist">{track.artist}</span>
          </div>

          {/* Audio controls + Spectrum waveform */}
          <div className="player-controls-section">
            {audioUrl && (
              <button 
                className={`player-control-btn ${isPlaying ? 'playing' : ''}`}
                onClick={handlePlayPause}
                aria-label={isPlaying ? "Pause theme track" : "Play theme track"}
              >
                {isPlaying ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                  </svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" style={{ marginLeft: '2px' }}>
                    <path d="M8 5v14l11-7z" />
                  </svg>
                )}
              </button>
            )}

            <div className="player-waveform-container">
              <div 
                className={`player-waveform-spectrum ${!audioUrl ? 'disabled' : ''}`} 
                onClick={audioUrl ? handleSeek : undefined}
                ref={waveformRef}
                title={audioUrl ? "Seek audio position" : undefined}
              >
                {WAVE_BARS.map((height, i) => {
                  const isActive = progressRatio >= (i / WAVE_BARS.length);
                  return (
                    <div 
                      key={i} 
                      className={`waveform-bar ${isActive ? 'active' : ''}`}
                      style={{ height: `${height}%` }}
                    />
                  );
                })}
              </div>
              <div className="player-time-readout">
                <span>{formatTime(progress.position)}</span>
                <span className="divider">/</span>
                <span>{formatTime(durationToShow)}</span>
              </div>
            </div>

            {/* Spotify Redirect Link */}
            <a 
              href={track.spotifyUrl} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="player-spotify-link"
              title="Open on Spotify"
            >
              <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm4.586 14.424c-.18.295-.565.387-.86.207-2.377-1.454-5.37-1.783-8.894-.982-.336.075-.668-.135-.744-.47-.077-.336.135-.668.47-.743 3.856-.88 7.15-.5 9.822 1.136.295.178.387.563.206.861zm1.225-2.72c-.227.367-.707.487-1.074.26-2.72-1.672-6.87-2.157-10.082-1.182-.413.125-.85-.107-.975-.52-.125-.413.107-.85.52-.975 3.678-1.117 8.25-.57 11.35 1.335.368.226.488.707.26 1.074zm.107-2.847C14.528 8.7 9.07 8.52 5.9 9.482c-.495.15-1.02-.13-1.17-.625-.15-.496.13-1.02.625-1.17 3.66-1.11 9.68-.9 13.56 1.402.446.265.59.84.327 1.286-.264.445-.84.59-1.285.327z"/>
              </svg>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
