import { getNowPlaying } from '@/lib/spotify';
import { supabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

let cachedNowPlaying = null;
let lastFetchedTime = 0;
const CACHE_TTL = 5000; // 5 seconds cache TTL

// Helper to fetch last played song from Supabase settings
async function fetchLastPlayedFromDb() {
  try {
    const { data } = await supabase
      .from('settings')
      .select('value')
      .eq('key', 'last_played_song')
      .maybeSingle();
    
    if (data && data.value) {
      return data.value;
    }
  } catch (err) {
    console.error('Failed to read last played song from Supabase:', err.message);
  }
  return null;
}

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
      const lastPlayed = await fetchLastPlayedFromDb();
      cachedNowPlaying = {
        isPlaying: false,
        wasListening: !!lastPlayed,
        ...(lastPlayed || {})
      };
      lastFetchedTime = now;
      return new Response(JSON.stringify(cachedNowPlaying), {
        status: 200,
        headers,
      });
    }

    const song = await response.json();
    
    // Sometimes Spotify API returns an empty object or null item even on 200 status
    if (!song || !song.item) {
      const lastPlayed = await fetchLastPlayedFromDb();
      cachedNowPlaying = {
        isPlaying: false,
        wasListening: !!lastPlayed,
        ...(lastPlayed || {})
      };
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

    // Detect if track changed to avoid database write spam
    const trackChanged = !cachedNowPlaying || 
                         cachedNowPlaying.title !== title || 
                         cachedNowPlaying.artist !== artist;

    if (trackChanged) {
      try {
        await supabase.from('settings').upsert({
          key: 'last_played_song',
          value: {
            title,
            artist,
            album,
            albumImageUrl,
            songUrl,
            durationMs
          }
        });
      } catch (dbErr) {
        console.error('Failed to write last played song to Supabase:', dbErr.message);
      }
    }

    cachedNowPlaying = {
      album,
      albumImageUrl,
      artist,
      isPlaying,
      wasListening: true,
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
    
    // On error, fall back to last played song from DB if possible
    const lastPlayed = await fetchLastPlayedFromDb();
    const fallbackPayload = {
      isPlaying: false,
      wasListening: !!lastPlayed,
      ...(lastPlayed || {}),
      error: e.message
    };
    
    return new Response(JSON.stringify(fallbackPayload), {
      status: 200,
      headers,
    });
  }
}
