import { getNowPlaying } from '@/lib/spotify';

export const dynamic = 'force-dynamic';

export async function GET() {
  const headers = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-cache, no-store, must-revalidate, max-age=0',
    'Pragma': 'no-cache',
    'Expires': '0',
    'Access-Control-Allow-Origin': '*',
  };

  try {
    const response = await getNowPlaying();

    if (response.status === 204 || response.status > 400) {
      return new Response(JSON.stringify({ isPlaying: false }), {
        status: 200,
        headers,
      });
    }

    const song = await response.json();
    
    // Sometimes Spotify API returns an empty object or null item even on 200 status
    if (!song || !song.item) {
      return new Response(JSON.stringify({ isPlaying: false }), {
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

    return new Response(
      JSON.stringify({
        album,
        albumImageUrl,
        artist,
        isPlaying,
        songUrl,
        title,
        progressMs,
        durationMs,
      }),
      {
        status: 200,
        headers,
      }
    );
  } catch (e) {
    console.error('Error fetching now playing track from Spotify API:', e.message);
    return new Response(JSON.stringify({ isPlaying: false, error: e.message }), {
      status: 200,
      headers,
    });
  }
}
