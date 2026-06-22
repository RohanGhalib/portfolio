import { NextResponse } from 'next/server';

export async function GET(request) {
  const client_id = process.env.SPOTIFY_CLIENT_ID;
  if (!client_id) {
    return new Response("Missing SPOTIFY_CLIENT_ID in env. Please set it in your .env.local file.", { status: 500 });
  }

  // Determine redirect URI: use SPOTIFY_REDIRECT_URI from env or construct dynamically
  let redirect_uri = process.env.SPOTIFY_REDIRECT_URI;
  if (!redirect_uri) {
    const url = new URL(request.url);
    redirect_uri = `${url.protocol}//${url.host}/api/callback`;
  }

  const scope = [
    'user-read-private',
    'user-read-email',
    'user-read-currently-playing'
  ].join(' ');

  const spotifyUrl = `https://accounts.spotify.com/authorize?response_type=code&client_id=${client_id}&scope=${encodeURIComponent(scope)}&redirect_uri=${encodeURIComponent(redirect_uri)}`;

  return NextResponse.redirect(spotifyUrl);
}
