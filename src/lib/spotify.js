const client_id = process.env.SPOTIFY_CLIENT_ID;
const client_secret = process.env.SPOTIFY_CLIENT_SECRET;
const refresh_token = process.env.SPOTIFY_REFRESH_TOKEN;

const basic = Buffer.from(`${client_id}:${client_secret}`).toString('base64');
const TOKEN_ENDPOINT = `https://accounts.spotify.com/api/token`;

let cachedToken = null;
let tokenExpiresAt = 0;

const getAccessToken = async () => {
  const now = Date.now();
  if (cachedToken && now < tokenExpiresAt) {
    return { access_token: cachedToken };
  }

  if (!client_id || !client_secret || !refresh_token) {
    throw new Error('Spotify API environment variables (SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, SPOTIFY_REFRESH_TOKEN) are not configured in .env.local');
  }

  const response = await fetch(TOKEN_ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basic}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token,
    }),
    next: {
      revalidate: 0
    }
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to get Spotify access token: ${errorText}`);
  }

  const data = await response.json();
  cachedToken = data.access_token;
  // Set expiration time with a 60-second safety buffer
  tokenExpiresAt = now + (data.expires_in - 60) * 1000;

  return data;
};

const NOW_PLAYING_ENDPOINT = `https://api.spotify.com/v1/me/player/currently-playing?market=from_token`;

export const getNowPlaying = async () => {
  const { access_token } = await getAccessToken();

  return fetch(NOW_PLAYING_ENDPOINT, {
    headers: {
      Authorization: `Bearer ${access_token}`,
    },
    next: {
      revalidate: 0
    }
  });
};

export const getTrack = async (trackId) => {
  const { access_token } = await getAccessToken();

  return fetch(`https://api.spotify.com/v1/tracks/${trackId}`, {
    headers: {
      Authorization: `Bearer ${access_token}`,
    },
  });
};
