export const mockProjects = [
  {
    id: "bwpjamiat",
    title: "BWP Jamiat Portal",
    description: "A comprehensive community portal and resource directory for the BWP community, featuring real-time updates and interactive member hubs.",
    url: "https://bwpjamiat.org",
    tags: ["Next.js", "Firebase", "Vanilla CSS"],
    bgClass: "cherry-bg",
    accentColor: "#810100"
  },
  {
    id: "callingmanager",
    title: "Calling Manager",
    description: "An automated calling and communication suite for managing institutional outreach programs and volunteer coordination.",
    url: "#",
    tags: ["React", "Node.js", "WebRTC"],
    bgClass: "noir-bg",
    accentColor: "#1B1717"
  },
  {
    id: "campfire",
    title: "Campfire Frame",
    description: "A collaborative digital whiteboard space with modern sharing capabilities, built for remote-first creative brainstorm sessions.",
    url: "#",
    tags: ["Next.js", "WebSockets", "Canvas"],
    bgClass: "cotton-bg",
    accentColor: "#EDEBDD"
  },
  {
    id: "hackclub",
    title: "Hack Club BWP",
    description: "Platform designed for high school coders to build, showcase, and run workshops with interactive learning tracks.",
    url: "https://hackclub.com",
    tags: ["React", "Tailwind", "MDX"],
    bgClass: "cherry-bg",
    accentColor: "#810100"
  },
  {
    id: "captures",
    title: "Capture BWP",
    description: "A high-performance media storage and photography showcase portal celebrating local architecture and heritage.",
    url: "#",
    tags: ["Next.js", "Cloudinary", "Framer Motion"],
    bgClass: "noir-bg",
    accentColor: "#1B1717"
  }
];

export const mockArticles = [
  {
    id: "urdu-typography",
    type: "note",
    title: "The Renaissance of Urdu Typography in Modern Web Design",
    description: "Exploring the intersections of traditional Nastaliq script rules and responsive typography practices in digital user interfaces.",
    featured_image_url: "/photos/1.png",
    published_at: 1776268800000, // 2026-04-12
    spotify_track_id: null,
    audio_url: null,
    content: `
      <p>Urdu Nastaliq has historically been one of the most beautiful yet complex calligraphic styles to render digitally. Due to its vertical cascading flow and contextual glyph substitutions, standard web engines have struggled to display it beautifully.</p>
      <p>In this article, we look at how CSS modern layout engines, variable fonts, and advanced OpenType features are enabling designers to bridge the gap between historical heritage and digital modern interfaces, creating a unique hybrid aesthetic.</p>
    `
  },
  {
    id: "designing-heritage",
    type: "note",
    title: "Designing for Heritage: Aesthetic Roots in Minimalist Spaces",
    description: "How to craft digital experiences that respect regional cultural memory while maintaining modern accessibility standards and premium minimalism.",
    featured_image_url: null,
    published_at: 1778860800000, // 2026-05-12
    spotify_track_id: null,
    audio_url: null,
    content: `
      <p>Minimalism is often associated with Swiss design—clean typography, rigid grids, and monochromatic palettes. However, when we look at eastern aesthetics, minimalism manifests through space, poetic balance, and calligraphic textures.</p>
      <p>By using warm colors like cotton, deep cherry red, and organic outlines, we can build web portfolios that feel deeply personal, warm, and rich in storytelling without cluttering the screen.</p>
    `
  },
  {
    id: "nextjs-16-routing",
    type: "tech",
    title: "Mastering Performance in Server-First Next.js Systems",
    description: "Deep dive into server actions, client cache invalidation, and optimizing heavy page loads for lightning-fast portfolio experiences.",
    featured_image_url: null,
    published_at: 1781275927000, // 2026-06-11
    spotify_track_id: null,
    audio_url: null,
    content: `
      <p>Next.js has evolved into a powerful server-first framework. Leveraging Server Components enables us to offload heavy computations, API requests, and initial HTML rendering to the server edge, leaving the client with minimal JavaScript to run.</p>
      <p>We analyze dynamic routing patterns, suspense boundaries, and caching policies that ensure your designs load instantly anywhere in the world.</p>
    `
  },
  {
    id: "ghalib-echoes",
    type: "poetry",
    title: "On Quiet Nights in Bahawalpur",
    description: "A few stray couplets on distance, memory, and the silence left behind when the courtyard lamps go out.",
    featured_image_url: null,
    published_at: 1783867927000,
    spotify_track_id: null,
    audio_url: null,
    content: `
      <p>We carry whole cities inside our chests—brick, dust, and half-finished prayers—long after the streets themselves have fallen asleep.</p>
      <p>What remains is not the noise we made, but the quiet trace of a lantern kept burning for someone still on the road.</p>
    `
  }
];

export const secretArticle = {
  title: "A Hidden Chapter of Our Story",
  content: `
    <p style="font-size: 1.25rem; line-height: 1.8;">
      Sometimes, the most beautiful paths are the ones we walk together in silence. 
      You are my constant inspiration, my favorite design, and the code I'd write a thousand times over. 
      Here's to the digital stars we build. ❤️
    </p>
  `
};

export const mockPhotos = [
  { src: "/photos/1.png", title: "Heritage Calligraphy No. 1" },
  { src: "/photos/2.png", title: "Heritage Calligraphy No. 2" },
  { src: "/photos/3.png", title: "Urdu Adab Minimal Art" },
  { src: "/photos/4.png", title: "Nastaliq Aesthetics" },
  { src: "/photos/5.png", title: "Cherry & Cotton Contrast" },
  { src: "/photos/6.png", title: "BWP Architecture Frame" },
  { src: "/photos/7.png", title: "Monochrome Heritage" },
  { src: "/photos/8.png", title: "Ghalib Calligraphy Fragment" },
  { src: "/photos/9.png", title: "Poetic Borders" }
];
