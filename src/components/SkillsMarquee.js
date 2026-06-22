"use client";
import React, { useEffect, useRef, useState, useMemo } from 'react';
import './SkillsMarquee.css';

const SKILLS = [
  { name: "Spotify", color: "1DB954", logo: "spotify", logoColor: "white" },
  { name: "JavaScript", color: "F7DF1E", logo: "javascript", logoColor: "black" },
  { name: "TypeScript", color: "3178C6", logo: "typescript", logoColor: "white" },
  { name: "Go", color: "00ADD8", logo: "go", logoColor: "white" },
  { name: "Rust", color: "000000", logo: "rust", logoColor: "white" },
  { name: "Swift", color: "F05138", logo: "swift", logoColor: "white" },
  { name: "Kotlin", color: "7F52FF", logo: "kotlin", logoColor: "white" },
  { name: "Dart", color: "0175C2", logo: "dart", logoColor: "white" },
  { name: "Webpack", color: "8DD6F9", logo: "webpack", logoColor: "black" },
  { name: "Angular", color: "DD0031", logo: "angular", logoColor: "white" },
  { name: "Vue.js", color: "4FC08D", logo: "vuedotjs", logoColor: "white" },
  { name: "Svelte", color: "FF3E00", logo: "svelte", logoColor: "white" },
  { name: "Next.js", color: "000000", logo: "nextdotjs", logoColor: "white" },
  { name: "Nuxt", color: "00C58E", logo: "nuxtdotjs", logoColor: "white" },
  { name: "Vite", color: "646CFF", logo: "vite", logoColor: "white" },
  { name: "Express.js", color: "404D59", logo: "express", logoColor: "white" },
  { name: "NestJS", color: "E0234E", logo: "nestjs", logoColor: "white" },
  { name: "FastAPI", color: "009688", logo: "fastapi", logoColor: "white" },
  { name: "Spring Boot", color: "6DB33F", logo: "springboot", logoColor: "white" },
  { name: "Django", color: "092E20", logo: "django", logoColor: "white" },
  { name: "Flask", color: "000000", logo: "flask", logoColor: "white" },
  { name: "Laravel", color: "FF2D20", logo: "laravel", logoColor: "white" },
  { name: "Nginx", color: "009639", logo: "nginx", logoColor: "white" },
  { name: "Linux", color: "FCC624", logo: "linux", logoColor: "black" },
  { name: "Ubuntu", color: "E95420", logo: "ubuntu", logoColor: "white" },
  { name: "Debian", color: "A81D33", logo: "debian", logoColor: "white" },
  { name: "Arch Linux", color: "1793D1", logo: "archlinux", logoColor: "white" },
  { name: "Fedora", color: "294172", logo: "fedora", logoColor: "white" },
  { name: "Postman", color: "FF6C37", logo: "postman", logoColor: "white" },
  { name: "Adobe Photoshop", color: "31A8FF", logo: "adobephotoshop", logoColor: "white" },
  { name: "Blender", color: "F5792A", logo: "blender", logoColor: "white" },
  { name: "Unity", color: "100000", logo: "unity", logoColor: "white" },
  { name: "React", color: "61DAFB", logo: "react", logoColor: "black" },
  { name: "Node.js", color: "339939", logo: "nodedotjs", logoColor: "white" },
  { name: "PHP", color: "777BB4", logo: "php", logoColor: "white" },
  { name: "Vercel", color: "000000", logo: "vercel", logoColor: "white" },
  { name: "Cloudflare", color: "F38020", logo: "cloudflare", logoColor: "white" },
  { name: "Coolify", color: "000000", logo: "coolify", logoColor: "white" },
  { name: "GitHub Actions", color: "2088FF", logo: "githubactions", logoColor: "white" },
  { name: "PostgreSQL", color: "4169E1", logo: "postgresql", logoColor: "white" },
  { name: "Adobe Illustrator", color: "FF9A00", logo: "adobeillustrator", logoColor: "white" },
  { name: "Raspberry Pi", color: "A22846", logo: "raspberrypi", logoColor: "white" },
  { name: "Arduino", color: "00979D", logo: "arduino", logoColor: "white" },
  { name: "ChatGPT", color: "10A37F", logo: "openai", logoColor: "white" },
  { name: "Google Gemini", color: "8E75FF", logo: "googlegemini", logoColor: "white" },
  { name: "Claude", color: "D97757", logo: "anthropic", logoColor: "white" },
  { name: "Affinity Designer", color: "1B72BE", logo: "affinitydesigner", logoColor: "white" },
  { name: "Affinity Photo", color: "7E45C4", logo: "affinity", logoColor: "white" },
  { name: "OpenRouter", color: "000000", logo: "openrouter", logoColor: "white" },
  { name: "GitHub CLI", color: "181717", logo: "github", logoColor: "white" },
  { name: "EndeavourOS", color: "27255F", logo: "endeavouros", logoColor: "white" },
  { name: "Kitty", color: "522A5E", logo: "kitty", logoColor: "white" },
  { name: "NPM", color: "CB3837", logo: "npm", logoColor: "white" },
  { name: "PNPM", color: "F69220", logo: "pnpm", logoColor: "white" },
  { name: "Yarn", color: "2C8EBB", logo: "yarn", logoColor: "white" },
  { name: "Docker", color: "2496ED", logo: "docker", logoColor: "white" },
  { name: "Virtual File Systems (VFS)", color: "00599C", logo: "linux", logoColor: "white" }, 
  { name: "Model Context Protocol", color: "000000", logo: "github", logoColor: "white" }, 
  { name: "Bash", color: "4EAA25", logo: "gnubash", logoColor: "white" },
  { name: "Zsh", color: "111111", logo: "zsh", logoColor: "white" },
  { name: "GRUB", color: "000000", logo: "gnu", logoColor: "white" },
  { name: "JSON", color: "000000", logo: "json", logoColor: "white" },
  { name: "Markdown", color: "000000", logo: "markdown", logoColor: "white" },
  { name: "Typography", color: "000000", logo: "adobefonts", logoColor: "white" },
  { name: "VS Code", color: "007ACC", logo: "visualstudiocode", logoColor: "white" },
  { name: "Cursor", color: "000000", logo: "cursor", logoColor: "white" },
  { name: "Neovim", color: "57A143", logo: "neovim", logoColor: "white" },
  { name: "Supabase", color: "3ECF8E", logo: "supabase", logoColor: "white" },
  { name: "Prisma", color: "2D3748", logo: "prisma", logoColor: "white" },
  { name: "Redis", color: "DC382D", logo: "redis", logoColor: "white" },
  { name: "Framer Motion", color: "0055FF", logo: "framer", logoColor: "white" },
  { name: "Radix UI", color: "161618", logo: "radixui", logoColor: "white" },
  { name: "Redux", color: "764ABC", logo: "redux", logoColor: "white" },
  { name: "GraphQL", color: "E10098", logo: "graphql", logoColor: "white" },
  { name: "Socket.io", color: "010101", logo: "socketdotio", logoColor: "white" },
  { name: "JWT", color: "000000", logo: "jsonwebtokens", logoColor: "white" },
  { name: "Figma", color: "F24E1E", logo: "figma", logoColor: "white" },
  { name: "tmux", color: "1BB91F", logo: "tmux", logoColor: "white" },
  { name: "SSH", color: "231F20", logo: "gnuprivacyguard", logoColor: "white" },
  { name: "Instagram", color: "E4405F", logo: "instagram", logoColor: "white" },
  { name: "LinkedIn", color: "0A66C2", logo: "linkedin", logoColor: "white" },
  { name: "Facebook", color: "1877F2", logo: "facebook", logoColor: "white" },
  { name: "Chrome", color: "4285F4", logo: "googlechrome", logoColor: "white" },
  { name: "Helium", color: "475DFF", logo: "helium", logoColor: "white" },
  { name: "Firefox", color: "FF7139", logo: "firefoxbrowser", logoColor: "white" },
  { name: "ThinkPad", color: "E2231A", logo: "lenovo", logoColor: "white" },
  { name: "Pixel", color: "4285F4", logo: "google", logoColor: "white" },
  { name: "Antigravity", color: "000000", logo: "spacex", logoColor: "white" },
  { name: "Claude Code", color: "D97757", logo: "anthropic", logoColor: "white" },
  { name: "Codex", color: "000000", logo: "openai", logoColor: "white" },
  { name: "Flow", color: "E8BD36", logo: "typeform", logoColor: "black" },
  { name: "WhatsApp", color: "25D366", logo: "whatsapp", logoColor: "white" },
  { name: "Slack", color: "4A154B", logo: "slack", logoColor: "white" },
  { name: "Canva", color: "00C4CC", logo: "canva", logoColor: "white" },
  { name: "HackaTime", color: "38A852", logo: "wakatime", logoColor: "white" },
  { name: "Notion", color: "000000", logo: "notion", logoColor: "white" }
];

const chunkSize = Math.ceil(SKILLS.length / 4);
const part1 = SKILLS.slice(0, chunkSize);
const part2 = SKILLS.slice(chunkSize, chunkSize * 2);
const part3 = SKILLS.slice(chunkSize * 2, chunkSize * 3);
const part4 = SKILLS.slice(chunkSize * 3);

export default function SkillsMarquee() {
  const [searchTerm, setSearchTerm] = useState('');
  const [inputValue, setInputValue] = useState('');
  const searchTermRef = useRef('');
  const seekingStateRef = useRef(false);
  const debounceTimerRef = useRef(null);
  
  const targetsRef = useRef([null, null, null, null]);
  const hasMatchesGlobalRef = useRef(false);
  const springVelocities = useRef([0, 0, 0, 0]);
  const spinSpeedsRef = useRef([0, 0, 0, 0]);
  
  const marqueeRef = useRef(null);
  const row1Ref = useRef(null);
  const row2Ref = useRef(null);
  const row3Ref = useRef(null);
  const row4Ref = useRef(null);
  
  const currentX1 = useRef(0);
  const currentX2 = useRef(0);
  const currentX3 = useRef(0);
  const currentX4 = useRef(0);
  const lastScrollY = useRef(0);
  const velocity = useRef(0);
  const isHovered = useRef(false);

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setInputValue(val);
    
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    
    debounceTimerRef.current = setTimeout(() => {
      setSearchTerm(val);
      searchTermRef.current = val.toLowerCase();
    }, 400); 
  };

  const sortedParts = useMemo(() => {
    const term = searchTerm.toLowerCase();
    const sortPart = (part) => {
      if (!term) return part;
      const matched = part.filter(s => s.name.toLowerCase().startsWith(term));
      const unmatched = part.filter(s => !s.name.toLowerCase().startsWith(term));
      return [...matched, ...unmatched];
    };
    return [sortPart(part1), sortPart(part2), sortPart(part3), sortPart(part4)];
  }, [searchTerm]);

  React.useLayoutEffect(() => {
    const term = searchTerm.toLowerCase();
    const newTargets = [null, null, null, null];
    let globalHasMatch = false;

    if (term) {
      const rowRefs = [row1Ref, row2Ref, row3Ref, row4Ref];
      const directions = [-1, 1, -1, 1];

      for (let i = 0; i < 4; i++) {
        const numMatches = sortedParts[i].filter(s => s.name.toLowerCase().startsWith(term)).length;
        if (numMatches > 0 && rowRefs[i].current) {
           globalHasMatch = true;
           const matchedBadges = rowRefs[i].current.querySelectorAll(`img.matched`);
           
           const firstBadge = matchedBadges[numMatches * 2];
           const lastBadge = matchedBadges[numMatches * 2 + numMatches - 1];

           if (firstBadge && lastBadge) {
              const containerCenter = window.innerWidth / 2;
              const groupCenter = (firstBadge.offsetLeft + lastBadge.offsetLeft + lastBadge.offsetWidth) / 2;
              
              let tX = containerCenter - groupCenter;
              const resetThreshold = rowRefs[i].current.scrollWidth / 6;
              if (directions[i] === 1) tX += resetThreshold; 
              
              newTargets[i] = tX;
           }
        }
      }
    }
    
    targetsRef.current = newTargets;
    hasMatchesGlobalRef.current = globalHasMatch;
  }, [searchTerm, sortedParts]);

  useEffect(() => {
    lastScrollY.current = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const deltaY = currentScrollY - lastScrollY.current;
      velocity.current += Math.abs(deltaY) * 0.40;
      if (velocity.current > 100) velocity.current = 100;
      lastScrollY.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    let animationFrameId;
    
    const animate = () => {
      const baseSpeed = isHovered.current ? 0 : 0.8;
      velocity.current *= 0.92;
      if (velocity.current < 0.01) velocity.current = 0;

      const totalSpeed = baseSpeed + velocity.current;
      
      const term = searchTermRef.current;
      const rowRefs = [row1Ref, row2Ref, row3Ref, row4Ref];
      const currentXRefs = [currentX1, currentX2, currentX3, currentX4];
      const directions = [-1, 1, -1, 1];
      const multipliers = [1, 0.85, 1.15, 0.95];
      
      const targets = targetsRef.current;
      const globalHasMatch = hasMatchesGlobalRef.current;
      let currentlySeeking = false;

      for (let i = 0; i < 4; i++) {
        const rRef = rowRefs[i];
        const cXRef = currentXRefs[i];
        const dir = directions[i];
        const targetX = targets[i];
        
        if (!rRef.current) continue;

        if (term && targetX !== null) {
           const dist = Math.abs(targetX - cXRef.current);
           const vel = Math.abs(springVelocities.current[i]);
           
           if (dist > 0.5 || vel > 0.5) {
               currentlySeeking = true;
               
               const displacement = cXRef.current - targetX;
               const springForce = -0.04 * displacement;
               const dampingForce = -0.4 * springVelocities.current[i];
               const acceleration = springForce + dampingForce;
               
               springVelocities.current[i] += acceleration;
               cXRef.current += springVelocities.current[i];
           } else {
               cXRef.current = Math.round(targetX);
               springVelocities.current[i] = 0;
           }
        } else {
           const isGlobalSeeking = seekingStateRef.current;
           const targetSpinSpeed = (term && isGlobalSeeking && globalHasMatch) ? 25 : (totalSpeed * multipliers[i]);
           
           spinSpeedsRef.current[i] += (targetSpinSpeed - spinSpeedsRef.current[i]) * 0.04;
           cXRef.current += dir * spinSpeedsRef.current[i];
           
           springVelocities.current[i] = 0;
        }
      }

      seekingStateRef.current = currentlySeeking;

      for (let i = 0; i < 4; i++) {
        const cXRef = currentXRefs[i];
        const dir = directions[i];
        const rRef = rowRefs[i];
        const targetX = targets[i];
        
        if (!rRef.current) continue;
        
        if (!term || targetX === null) {
          const resetThreshold = rRef.current.scrollWidth / 6;
          if (Math.abs(cXRef.current) >= resetThreshold) {
             cXRef.current = cXRef.current % resetThreshold;
          }
          if (cXRef.current < 0 && dir === 1) {
             cXRef.current += resetThreshold;
          }
        }
      }

      if (row1Ref.current) row1Ref.current.style.transform = `translate3d(${currentX1.current}px, 0, 0)`;
      if (row2Ref.current) row2Ref.current.style.transform = `translate3d(${- (row2Ref.current.scrollWidth / 6) + currentX2.current}px, 0, 0)`; 
      if (row3Ref.current) row3Ref.current.style.transform = `translate3d(${currentX3.current}px, 0, 0)`;
      if (row4Ref.current) row4Ref.current.style.transform = `translate3d(${- (row4Ref.current.scrollWidth / 6) + currentX4.current}px, 0, 0)`;

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(animationFrameId);
    };
  }, [sortedParts]);

  const handleMouseEnter = () => { isHovered.current = true; };
  const handleMouseLeave = () => { isHovered.current = false; };

  const renderMarqueeRow = (items, ref) => (
    <div className="marquee-row" ref={ref} onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
      {[0, 1, 2, 3, 4, 5].map(copyIndex => 
        items.map((skill) => {
          const isMatched = searchTerm && skill.name.toLowerCase().startsWith(searchTerm.toLowerCase());
          const isDimmed = searchTerm && !isMatched;
          
          return (
            <img 
              key={`${skill.name}-copy-${copyIndex}`}
              data-skill={skill.name.toLowerCase()}
              className={`marquee-badge ${isMatched ? 'matched' : ''} ${isDimmed ? 'dimmed' : ''}`}
              src={`https://img.shields.io/badge/-${encodeURIComponent(skill.name)}-${skill.color}?style=flat-square&logo=${skill.logo}&logoColor=${skill.logoColor}`}
              alt={skill.name}
              draggable="false"
            />
          );
        })
      )}
    </div>
  );

  return (
    <section className="skills-marquee-container" ref={marqueeRef}>
      <div className="skills-marquee-sticky">
        <div className="marquee-header">
          <h2>tech <span className="italic-accent">stack</span></h2>
          <p>what i can do</p>
        </div>
        
        <div className="marquee-content-wrapper">
          <div className="marquee-content">
            {renderMarqueeRow(sortedParts[0], row1Ref)}
            {renderMarqueeRow(sortedParts[1], row2Ref)}
            {renderMarqueeRow(sortedParts[2], row3Ref)}
            {renderMarqueeRow(sortedParts[3], row4Ref)}
          </div>
        </div>
        
        <div className="marquee-fade-left"></div>
        <div className="marquee-fade-right"></div>
        
        <div className="marquee-search-container">
          <input 
            type="text" 
            className="marquee-search-input" 
            placeholder="Type A Skill....." 
            value={inputValue}
            onChange={handleSearchChange}
          />
        </div>
      </div>
    </section>
  );
}
