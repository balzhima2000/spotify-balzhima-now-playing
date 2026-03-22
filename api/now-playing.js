const client_id = process.env.9d330ee8a1e246c4b09f872446d98175;
const client_secret = process.env.b45661c608c0421fa1f86cc13af20044;
const refresh_token = process.env.BQBYkdtP2wfnCBp0kul5CQcpY5s-fuzEFbDS6THiakK0aOu0ytO89lK0juQGRajI3wksBKDsccNZMAwGqgHOrJ80dRgAZWTANuwF3TMS-01DhWjJeByaqmNupMH_2iWYavI3fs3U8bx1edmX8cAq0zGg1N-TanhF3_T3NqtgYCHVEbAL-tGXNjZqLv-ipa9cGK5qHskzRORo_kAr2oRdymP6Yj8Nn01UzlyqGixeDAjGLy58AvIORBMg8_kUdMQ","token_type":"Bearer","expires_in":3600,"refresh_token":"AQDOw4E5TNwvHeQcS_XhVgrMxBp44GWOEaDHBylTGSZsqxz9hLkBn4f3AJCHeSg49PaJ2era5dmBoFcNrZLAvlYF8G_1ujaNG3K6sGhtVgz5MKsLhWkqtea0CO3QfdxfX6I;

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
  const { access_token } = await getAccessToken();

  const nowRes = await fetch("https://api.spotify.com/v1/me/player/currently-playing", {
    headers: { Authorization: `Bearer ${access_token}` },
  });

  if (nowRes.status === 200) {
    const data = await nowRes.json();
    if (data.is_playing) {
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
  const track = recent.items[0].track;

  return res.json({
    isPlaying: false,
    title: track.name,
    artist: track.artists.map(a => a.name).join(", "),
    albumImageUrl: track.album.images[1].url,
    songUrl: track.external_urls.spotify,
    playedAt: recent.items[0].played_at,
  });
}
