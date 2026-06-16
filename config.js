// Configuratie voor de YouTube-vragentool (project: literatuur-totaal, schema youtube_quiz)
// De publishable key mag publiek in de browser staan: de tabellen zijn afgeschermd
// en alle toegang loopt via afgeschermde RPC-functies.
const SUPABASE_URL = "https://vygkciuiptfyridhrxbp.supabase.co";
const SUPABASE_KEY = "sb_publishable_u-EHJ6MaNTuPnO3SLWGEWA_IKGbFHlh";

// Roept een database-functie aan via de PostgREST RPC-endpoint.
async function callRpc(fn, params) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: {
      "apikey": SUPABASE_KEY,
      "Authorization": `Bearer ${SUPABASE_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(params || {})
  });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
  if (!res.ok) {
    const msg = (data && (data.message || data.hint || data.error)) || text || `Fout ${res.status}`;
    throw new Error(msg);
  }
  return data;
}

// Haalt het YouTube-video-ID uit een plak-URL of geeft de invoer terug als het al een ID lijkt.
function parseYouTubeId(input) {
  if (!input) return "";
  input = input.trim();
  // Al een kaal ID (11 tekens, geen / of .)?
  if (/^[A-Za-z0-9_-]{11}$/.test(input)) return input;
  const patterns = [
    /[?&]v=([A-Za-z0-9_-]{11})/,        // youtube.com/watch?v=ID
    /youtu\.be\/([A-Za-z0-9_-]{11})/,    // youtu.be/ID
    /embed\/([A-Za-z0-9_-]{11})/,        // youtube.com/embed/ID
    /shorts\/([A-Za-z0-9_-]{11})/        // youtube.com/shorts/ID
  ];
  for (const p of patterns) {
    const m = input.match(p);
    if (m) return m[1];
  }
  return "";
}

// Seconden -> "m:ss"
function fmtTime(sec) {
  sec = Math.max(0, Math.round(sec));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

// "m:ss" of "ss" -> seconden
function parseTime(str) {
  if (str == null) return 0;
  str = String(str).trim();
  if (str === "") return 0;
  if (str.includes(":")) {
    const [m, s] = str.split(":");
    return (parseInt(m, 10) || 0) * 60 + (parseInt(s, 10) || 0);
  }
  return parseInt(str, 10) || 0;
}
