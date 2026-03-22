const client_id = process.env.SPOTIFY_CLIENT_ID;
const client_secret = process.env.SPOTIFY_CLIENT_SECRET;
const refresh_token = process.env.SPOTIFY_REFRESH_TOKEN;

const getAccessToken = async () => {
  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${Buffer.from(`${client_id}:${client_secret}`).toString("base64")}`,
    },
    body: `grant_type=refresh_token&refresh_token=${refresh_token}`,
  });
  return res.json();
};

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  
  try {
    const { access_token } = await getAccessToken();

    const nowRes = await fetch("https://api.spotify.com/v1/me/player/currently-playing", {
      headers: { Authorization: `Bearer ${access_token}` },
    });

    if (nowRes.status === 200) {
      const data = await nowRes.json();
      if (data && data.is_playing) {
        return res.json({
          isPlaying: true,
          title: data.item.name,
          artist: data.item.artists.map(a => a.name).join(", "),
          albumImageUrl: data.item.album.images[1].url,
          songUrl: data.item.external_urls.spotify,
        });
      }
    }

    const recentRes = await fetch("https://api.spotify.com/v1/me/player/recently-played?limit=1", {
      headers: { Authorization: `Bearer ${access_token}` },
    });
    const recent = await recentRes.json();

    if (!recent.items || recent.items.length === 0) {
      return res.json({ isPlaying: false, title: "Nothing yet", artist: "", albumImageUrl: "", songUrl: "" });
    }

    const track = recent.items[0].track;
    return res.json({
      isPlaying: false,
      title: track.name,
      artist: track.artists.map(a => a.name).join(", "),
      albumImageUrl: track.album.images[1].url,
      songUrl: track.external_urls.spotify,
      playedAt: recent.items[0].played_at,
    });

  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
