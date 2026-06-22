import { NextResponse } from 'next/server';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');

  if (!code) {
    return new Response("Error: No code provided", { status: 400 });
  }

  const client_id = process.env.SPOTIFY_CLIENT_ID;
  const client_secret = process.env.SPOTIFY_CLIENT_SECRET;

  if (!client_id || !client_secret) {
    return new Response("Missing SPOTIFY_CLIENT_ID or SPOTIFY_CLIENT_SECRET in env", { status: 500 });
  }

  // Determine redirect URI: use SPOTIFY_REDIRECT_URI from env or construct dynamically
  let redirect_uri = process.env.SPOTIFY_REDIRECT_URI;
  if (!redirect_uri) {
    const url = new URL(request.url);
    redirect_uri = `${url.protocol}//${url.host}/api/callback`;
  }

  const basic = Buffer.from(`${client_id}:${client_secret}`).toString('base64');

  try {
    const response = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${basic}`
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code: code,
        redirect_uri: redirect_uri
      })
    });

    const data = await response.json();

    if (data.error) {
      return new Response(data.error_description || "Failed to fetch tokens", { status: 500 });
    }

    const refresh_token = data.refresh_token;

    return new Response(`
      <html>
        <head>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; background: #121212; color: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; margin: 0; }
            .card { background: #181818; padding: 2rem; border-radius: 12px; border: 1px solid #282828; box-shadow: 0 4px 12px rgba(0,0,0,0.5); text-align: center; max-width: 500px; }
            h1 { color: #1DB954; font-size: 1.8rem; margin-top: 0; }
            p { color: #a7a7a7; line-height: 1.6; }
            code { background: #282828; padding: 12px; border-radius: 6px; display: block; word-break: break-all; margin: 20px 0; font-size: 1.1rem; border: 1px solid #3e3e3e; color: #1DB954; }
          </style>
        </head>
        <body>
          <div class="card">
            <h1>Spotify Connection Successful!</h1>
            <p>Copy the Refresh Token below and add it to your <code>.env.local</code> file as <code>SPOTIFY_REFRESH_TOKEN</code>:</p>
            <code>${refresh_token}</code>
            <p>Then restart your development server to apply the changes.</p>
          </div>
        </body>
      </html>
    `, { headers: { 'Content-Type': 'text/html' } });
  } catch (err) {
    return new Response(`Error exchanging code for token: ${err.message}`, { status: 500 });
  }
}
