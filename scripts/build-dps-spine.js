const sharp = require('sharp');
const path = require('path');

async function buildDpsSpine() {
  const width = 50;
  const height = 600;

  // 1. Process the iconic title plaque to fit neatly near the head of the spine
  const plaqueSize = 38;
  const plaque = await sharp('public/books/dps-title-plaque.png')
    .resize(plaqueSize, plaqueSize, { fit: 'contain' })
    .png()
    .toBuffer();

  // 2. SVG Spine with crimson maroon leather, gold foil typography, and Welton Academy Carpe Diem crest
  const svg = `
  <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <!-- Deep Crimson Maroon Leather Grain -->
      <linearGradient id="maroonLeather" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#2a0404" />
        <stop offset="14%" stop-color="#540a0a" />
        <stop offset="35%" stop-color="#730e0e" />
        <stop offset="60%" stop-color="#881212" />
        <stop offset="85%" stop-color="#540a0a" />
        <stop offset="100%" stop-color="#220303" />
      </linearGradient>

      <!-- Warm Golden Amber Foil -->
      <linearGradient id="amberFoil" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#df9f28" />
        <stop offset="35%" stop-color="#ffecb3" />
        <stop offset="70%" stop-color="#e5ad38" />
        <stop offset="100%" stop-color="#a66e11" />
      </linearGradient>

      <!-- 3D Specular Curvature Overlay -->
      <linearGradient id="sheen" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="rgba(0,0,0,0.6)" />
        <stop offset="18%" stop-color="rgba(255,255,255,0.24)" />
        <stop offset="60%" stop-color="transparent" />
        <stop offset="90%" stop-color="rgba(0,0,0,0.25)" />
        <stop offset="100%" stop-color="rgba(0,0,0,0.7)" />
      </linearGradient>

      <filter id="dropShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="1.5" stdDeviation="1.2" flood-color="#180101" flood-opacity="0.95"/>
      </filter>
    </defs>

    <!-- Base Crimson Maroon Leather -->
    <rect width="${width}" height="${height}" fill="url(#maroonLeather)" />

    <!-- Gold Blind-Debossed Margin Rules -->
    <line x1="4.5" y1="10" x2="4.5" y2="${height - 10}" stroke="url(#amberFoil)" stroke-width="1.2" opacity="0.85" />
    <line x1="${width - 4.5}" y1="10" x2="${width - 4.5}" y2="${height - 10}" stroke="url(#amberFoil)" stroke-width="1.2" opacity="0.85" />

    <!-- Top Woven Crimson & Gold Headband -->
    <rect x="7" y="14" width="${width - 14}" height="4" fill="url(#amberFoil)" rx="1" />
    <rect x="10" y="21" width="${width - 20}" height="1.5" fill="#ffffff" opacity="0.75" />

    <!-- Plaque Frame Shadow/Border -->
    <rect x="${width/2 - plaqueSize/2 - 2}" y="36" width="${plaqueSize + 4}" height="${plaqueSize + 4}" fill="none" stroke="url(#amberFoil)" stroke-width="1.5" rx="2" />

    <!-- Gold Horizontal Divider under Plaque -->
    <line x1="8" y1="88" x2="${width - 8}" y2="88" stroke="url(#amberFoil)" stroke-width="1.5" />
    <polygon points="${width/2},85 ${width/2 + 3},88 ${width/2},91 ${width/2 - 3},88" fill="url(#amberFoil)" />

    <!-- MAIN VERTICAL TITLE: Bold Classical Garamond / Times Serif in Gold Foil -->
    <!-- Positioned from y=105 to y=330 -->
    <g transform="translate(${width/2 + 5.5}, 108) rotate(90)">
      <text 
        x="0" 
        y="0" 
        font-family="'Apple Garamond', 'Garamond', Georgia, serif" 
        font-weight="900" 
        font-size="14.5" 
        letter-spacing="2.4" 
        fill="url(#amberFoil)"
        filter="url(#dropShadow)"
        text-anchor="start"
      >DEAD POETS SOCIETY</text>
    </g>

    <!-- Center Ornament (Classical Quill / Poetry Diamond Flourish at y=335) -->
    <g transform="translate(${width/2}, 335)">
      <line x1="-15" y1="0" x2="15" y2="0" stroke="url(#amberFoil)" stroke-width="1.5" />
      <circle cx="0" cy="0" r="3.5" fill="url(#amberFoil)" />
      <polygon points="0,-3 3,0 0,3 -3,0" fill="#4d0505" />
      <circle cx="-18" cy="0" r="1.5" fill="url(#amberFoil)" />
      <circle cx="18" cy="0" r="1.5" fill="url(#amberFoil)" />
    </g>

    <!-- AUTHOR: N. H. KLEINBAUM in Cream / White Foil (y=355 to y=490) -->
    <g transform="translate(${width/2 + 4.5}, 355) rotate(90)">
      <text 
        x="0" 
        y="0" 
        font-family="Arial, sans-serif" 
        font-weight="bold" 
        font-size="10" 
        letter-spacing="2" 
        fill="#fdf3d8"
        filter="url(#dropShadow)"
        text-anchor="start"
      >N. H. KLEINBAUM</text>
    </g>

    <!-- Bottom Emblem: "CARPE DIEM" Crest / Seal (y=505 to y=555) -->
    <g transform="translate(${width/2}, 524)">
      <!-- Oval Medallion -->
      <ellipse cx="0" cy="0" rx="18" ry="16" fill="#1f0202" stroke="url(#amberFoil)" stroke-width="1.5" />
      <!-- Latin Motto inside oval -->
      <text 
        x="0" 
        y="-3" 
        font-family="'Apple Garamond', 'Garamond', serif" 
        font-weight="bold" 
        font-size="8.5" 
        letter-spacing="1" 
        fill="url(#amberFoil)" 
        text-anchor="middle"
      >CARPE</text>
      <text 
        x="0" 
        y="7" 
        font-family="'Apple Garamond', 'Garamond', serif" 
        font-weight="bold" 
        font-size="8.5" 
        letter-spacing="1" 
        fill="url(#amberFoil)" 
        text-anchor="middle"
      >DIEM</text>
    </g>

    <!-- Bottom Headband -->
    <rect x="10" y="566" width="${width - 20}" height="1.5" fill="#ffffff" opacity="0.75" />
    <rect x="7" y="572" width="${width - 14}" height="4" fill="url(#amberFoil)" rx="1" />

    <!-- 3D Cylindrical Curvature Sheen -->
    <rect width="${width}" height="${height}" fill="url(#sheen)" pointer-events="none" />
  </svg>
  `;

  // Composite the base SVG with the miniature poster title plaque
  await sharp(Buffer.from(svg))
    .composite([
      {
        input: plaque,
        top: 38,
        left: Math.round(width / 2 - plaqueSize / 2)
      }
    ])
    .png()
    .toFile('public/books/dead-poets-society-spine.png');

  console.log('Successfully created Dead Poets Society spine!');
}

buildDpsSpine().catch(console.error);
