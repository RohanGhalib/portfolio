import { getNowPlaying } from '@/lib/spotify';

export const dynamic = 'force-dynamic';

let cachedNowPlaying = null;
let lastFetchedTime = 0;
const CACHE_TTL = 5000; // 5 seconds cache TTL

export async function GET() {
  const headers = {
    'Content-Type': 'application/json',
    'Cache-Control': 'public, s-maxage=5, stale-while-revalidate=5',
    'Access-Control-Allow-Origin': '*',
  };

  const now = Date.now();

  // If cache is still valid, return it (adjusting progressMs dynamically for accuracy)
  if (cachedNowPlaying && (now - lastFetchedTime) < CACHE_TTL) {
    const elapsed = now - lastFetchedTime;
    const adjustedProgressMs = cachedNowPlaying.isPlaying && cachedNowPlaying.durationMs
      ? Math.min(cachedNowPlaying.progressMs + elapsed, cachedNowPlaying.durationMs)
      : cachedNowPlaying.progressMs;

    return new Response(
      JSON.stringify({
        ...cachedNowPlaying,
        progressMs: adjustedProgressMs
      }),
      {
        status: 200,
        headers,
      }
    );
  }

  try {
    const response = await getNowPlaying();

    if (response.status === 204 || response.status > 400) {
      cachedNowPlaying = { isPlaying: false };
      lastFetchedTime = now;
      return new Response(JSON.stringify(cachedNowPlaying), {
        status: 200,
        headers,
      });
    }

    const song = await response.json();
    
    // Sometimes Spotify API returns an empty object or null item even on 200 status
    if (!song || !song.item) {
      cachedNowPlaying = { isPlaying: false };
      lastFetchedTime = now;
      return new Response(JSON.stringify(cachedNowPlaying), {
        status: 200,
        headers,
      });
    }

    const isPlaying = song.is_playing;
    const title = song.item.name;
    const artist = song.item.artists.map((_artist) => _artist.name).join(', ');
    const album = song.item.album.name;
    const albumImageUrl = song.item.album.images[0]?.url || '/sajnicover.png';
    const songUrl = song.item.external_urls.spotify;
    const progressMs = song.progress_ms;
    const durationMs = song.item.duration_ms;

    cachedNowPlaying = {
      album,
      albumImageUrl,
      artist,
      isPlaying,
      songUrl,
      title,
      progressMs,
      durationMs,
    };
    lastFetchedTime = now;

    return new Response(JSON.stringify(cachedNowPlaying), {
      status: 200,
      headers,
    });
  } catch (e) {
    console.error('Error fetching now playing track from Spotify API:', e.message);
    // Don't cache on error so we can retry on the next fetch
    return new Response(JSON.stringify({ isPlaying: false, error: e.message }), {
      status: 200,
      headers,
    });
  }
}
