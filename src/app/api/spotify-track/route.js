import { getTrack } from '@/lib/spotify';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) {
    return new Response(JSON.stringify({ error: 'Track ID is required' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const response = await getTrack(id);

    if (response.status === 204 || response.status > 400) {
      return new Response(JSON.stringify({ error: 'Failed to fetch track' }), {
        status: response.status,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const track = await response.json();

    return new Response(
      JSON.stringify({
        title: track.name,
        artist: track.artists.map((_artist) => _artist.name).join(', '),
        album: track.album.name,
        albumImageUrl: track.album.images[0]?.url || '/sajnicover.png',
        spotifyUrl: track.external_urls.spotify,
        previewUrl: track.preview_url,
        durationMs: track.duration_ms,
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  } catch (e) {
    console.error('Error fetching track from Spotify API:', e.message);
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
