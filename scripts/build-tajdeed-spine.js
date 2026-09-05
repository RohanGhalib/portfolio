const sharp = require('sharp');

async function buildTajdeedSpine() {
  const width = 54;
  const height = 600;

  const portraitRaw = await sharp('public/books/tajdeed-portrait-crop.png')
    .resize(34, 34)
    .toBuffer();

  const circleMask = Buffer.from(`
    <svg width="34" height="34" viewBox="0 0 34 34">
      <circle cx="17" cy="17" r="16" fill="#ffffff" />
    </svg>
  `);

  const circularPortrait = await sharp(portraitRaw)
    .composite([{ input: circleMask, blend: 'dest-in' }])
    .png()
    .toBuffer();

  const svg = `
  <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="navyLeather" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#001229" />
        <stop offset="15%" stop-color="#00214a" />
        <stop offset="35%" stop-color="#002c63" />
        <stop offset="55%" stop-color="#003578" />
        <stop offset="85%" stop-color="#00214a" />
        <stop offset="100%" stop-color="#000f21" />
      </linearGradient>

      <linearGradient id="goldFoil" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#caa042" />
        <stop offset="30%" stop-color="#fdf1c7" />
        <stop offset="60%" stop-color="#e0bc60" />
        <stop offset="100%" stop-color="#9a741d" />
      </linearGradient>

      <linearGradient id="crease" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="rgba(0,0,0,0.55)" />
        <stop offset="18%" stop-color="rgba(255,255,255,0.22)" />
        <stop offset="60%" stop-color="transparent" />
        <stop offset="90%" stop-color="rgba(0,0,0,0.25)" />
        <stop offset="100%" stop-color="rgba(0,0,0,0.65)" />
      </linearGradient>

      <filter id="textGlow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="1.5" stdDeviation="1" flood-color="#000714" flood-opacity="0.9"/>
      </filter>
    </defs>

    <rect width="${width}" height="${height}" fill="url(#navyLeather)" />

    <!-- Gold edge borders -->
    <line x1="4.5" y1="12" x2="4.5" y2="${height - 12}" stroke="url(#goldFoil)" stroke-width="1.2" opacity="0.85" />
    <line x1="${width - 4.5}" y1="12" x2="${width - 4.5}" y2="${height - 12}" stroke="url(#goldFoil)" stroke-width="1.2" opacity="0.85" />

    <!-- Top Headband -->
    <rect x="7" y="16" width="${width - 14}" height="4" fill="url(#goldFoil)" rx="1" />
    <rect x="10" y="24" width="${width - 20}" height="1.5" fill="#ffffff" opacity="0.75" />

    <!-- Top Arch -->
    <path d="M 12 36 Q ${width/2} 28 42 36 L 42 41 Q ${width/2} 33 12 41 Z" fill="url(#goldFoil)" />
    <circle cx="${width/2}" cy="47" r="3" fill="url(#goldFoil)" />

    <!-- BOLD ENGLISH TITLE: 65px to ~270px -->
    <g transform="translate(${width/2 + 5}, 65) rotate(90)">
      <text 
        x="0" 
        y="0" 
        font-family="'Arial Black', 'Trebuchet MS', 'Franklin Gothic Heavy', sans-serif" 
        font-weight="900" 
        font-size="13" 
        letter-spacing="1.2" 
        fill="#ffffff"
        filter="url(#textGlow)"
        text-anchor="start"
      >TAJDEED O AHYA E DEEN</text>
    </g>

    <!-- Center Divider: at 295px -->
    <g transform="translate(${width/2}, 295)">
      <line x1="-15" y1="0" x2="15" y2="0" stroke="url(#goldFoil)" stroke-width="1.5" />
      <circle cx="0" cy="0" r="3.5" fill="url(#goldFoil)" />
      <polygon points="0,-2.5 2.5,0 0,2.5 -2.5,0" fill="#001838" />
    </g>

    <!-- Author in Gold Foil: 318px to ~470px -->
    <g transform="translate(${width/2 + 4}, 318) rotate(90)">
      <text 
        x="0" 
        y="0" 
        font-family="'Apple Garamond', 'Garamond', Georgia, serif" 
        font-weight="bold" 
        font-size="9.5" 
        letter-spacing="1.4" 
        fill="url(#goldFoil)"
        filter="url(#textGlow)"
        text-anchor="start"
      >SYED ABUL ALA MAUDUDI</text>
    </g>

    <!-- Bottom Medallion Frame at 522px -->
    <circle cx="${width/2}" cy="522" r="19" fill="url(#goldFoil)" />
    <circle cx="${width/2}" cy="522" r="17" fill="#001838" />

    <!-- Bottom Headband -->
    <rect x="10" y="566" width="${width - 20}" height="1.5" fill="#ffffff" opacity="0.75" />
    <rect x="7" y="572" width="${width - 14}" height="4" fill="url(#goldFoil)" rx="1" />

    <!-- 3D Curve Sheen -->
    <rect width="${width}" height="${height}" fill="url(#crease)" pointer-events="none" />
  </svg>
  `;

  await sharp(Buffer.from(svg))
    .composite([
      {
        input: circularPortrait,
        top: 522 - 17,
        left: Math.round(width / 2 - 17)
      }
    ])
    .png()
    .toFile('public/books/tajdeed-spine.png');

  console.log('Finished rebuilding Tajdeed spine with perfect non-overlapping geometry!');
}

buildTajdeedSpine().catch(console.error);
