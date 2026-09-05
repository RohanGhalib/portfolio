const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

async function createBookAssets() {
  const src = 'C:/Users/Rohan Ghalib/.gemini/antigravity/brain/4a41798c-3396-4d9e-8444-0b35a0bc9308/.user_uploaded/media_1788608975399.jpg';
  const outDir = path.resolve(process.cwd(), 'public/books');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  const coverOut = path.join(outDir, 'tajdeed-cover.png');
  const spineOut = path.join(outDir, 'tajdeed-spine.png');

  // 1. Process Front Cover
  await sharp(src)
    .resize(420, 600, { fit: 'cover' })
    .png()
    .toFile(coverOut);
  console.log('Cover saved to:', coverOut);

  // 2. Generate custom Spine
  const spineWidth = 52;
  const spineHeight = 600;

  const svgSpine = `
  <svg width="${spineWidth}" height="${spineHeight}" viewBox="0 0 ${spineWidth} ${spineHeight}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#001633" />
        <stop offset="25%" stop-color="#00275c" />
        <stop offset="50%" stop-color="#003780" />
        <stop offset="75%" stop-color="#00275c" />
        <stop offset="100%" stop-color="#001229" />
      </linearGradient>
      <linearGradient id="gold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#d4af37" />
        <stop offset="50%" stop-color="#fdf4d5" />
        <stop offset="100%" stop-color="#aa8008" />
      </linearGradient>
      <linearGradient id="emboss" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="rgba(0,0,0,0.45)" />
        <stop offset="25%" stop-color="rgba(255,255,255,0.18)" />
        <stop offset="75%" stop-color="transparent" />
        <stop offset="100%" stop-color="rgba(0,0,0,0.5)" />
      </linearGradient>
    </defs>

    <rect width="${spineWidth}" height="${spineHeight}" fill="url(#bg)" />

    <!-- Gold border margin lines -->
    <line x1="5" y1="12" x2="5" y2="${spineHeight - 12}" stroke="url(#gold)" stroke-width="1" opacity="0.75" />
    <line x1="${spineWidth - 5}" y1="12" x2="${spineWidth - 5}" y2="${spineHeight - 12}" stroke="url(#gold)" stroke-width="1" opacity="0.75" />

    <!-- Top Headband -->
    <rect x="8" y="16" width="${spineWidth - 16}" height="4" fill="url(#gold)" rx="1" />
    <rect x="12" y="24" width="${spineWidth - 24}" height="1.5" fill="#ffffff" opacity="0.6" />

    <!-- Top Diamond Motif -->
    <polygon points="${spineWidth/2},34 ${spineWidth/2 + 5},40 ${spineWidth/2},46 ${spineWidth/2 - 5},40" fill="url(#gold)" />

    <!-- Title Section (Vertical text reading top to bottom) -->
    <g transform="translate(${spineWidth/2 + 5}, 68) rotate(90)">
      <text 
        x="0" 
        y="0" 
        font-family="Georgia, 'Times New Roman', serif" 
        font-weight="bold" 
        font-size="14" 
        letter-spacing="2.8" 
        fill="#ffffff"
        text-anchor="start"
      >TAJDEED O AHYA E DEEN</text>
    </g>

    <!-- Center Gold Divider Motif -->
    <g transform="translate(${spineWidth/2}, 335)">
      <line x1="-12" y1="0" x2="12" y2="0" stroke="url(#gold)" stroke-width="1.5" />
      <polygon points="0,-3 3,0 0,3 -3,0" fill="url(#gold)" />
      <circle cx="-16" cy="0" r="1.5" fill="url(#gold)" />
      <circle cx="16" cy="0" r="1.5" fill="url(#gold)" />
    </g>

    <!-- Author Section -->
    <g transform="translate(${spineWidth/2 + 4}, 365) rotate(90)">
      <text 
        x="0" 
        y="0" 
        font-family="Arial, sans-serif" 
        font-weight="bold" 
        font-size="9.5" 
        letter-spacing="2.2" 
        fill="#e5c87e"
        text-anchor="start"
      >SYED ABUL ALA MAUDUDI</text>
    </g>

    <!-- Bottom Diamond Motif -->
    <polygon points="${spineWidth/2},546 ${spineWidth/2 + 4},551 ${spineWidth/2},556 ${spineWidth/2 - 4},551" fill="url(#gold)" />

    <!-- Bottom Headband -->
    <rect x="12" y="568" width="${spineWidth - 24}" height="1.5" fill="#ffffff" opacity="0.6" />
    <rect x="8" y="574" width="${spineWidth - 16}" height="4" fill="url(#gold)" rx="1" />

    <!-- 3D Cylindrical lighting sheen over everything -->
    <rect width="${spineWidth}" height="${spineHeight}" fill="url(#emboss)" pointer-events="none" />
  </svg>
  `;

  await sharp(Buffer.from(svgSpine))
    .png()
    .toFile(spineOut);
  console.log('Spine saved to:', spineOut);
}

createBookAssets().catch(console.error);
