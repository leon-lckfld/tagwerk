/* Spotify-Anbindung über die Web API: Login per PKCE (ohne Secret), Wiedergabe steuern, eigene Playlists lesen.
   Tagwerk spielt selbst nichts ab und lädt kein Spotify-Skript. Es spricht nur mit accounts.spotify.com und api.spotify.com. */
const SP_SCOPES = "user-modify-playback-state user-read-playback-state playlist-read-private playlist-read-collaborative";
const SP_STORE = (keys) => chrome.storage.local.get(keys);

function spB64url(buf) {
  let s = "";
  new Uint8Array(buf).forEach((b) => { s += String.fromCharCode(b); });
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function spRandom(n) { const a = new Uint8Array(n); crypto.getRandomValues(a); return spB64url(a); }

function spParseUri(input) {
  if (!input) return null;
  const m = /(playlist|album|artist)[\/:]([A-Za-z0-9]+)/.exec(input.trim());
  return m ? `spotify:${m[1]}:${m[2]}` : null;
}

async function spTokenRequest(params, old) {
  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(params),
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error("Spotify-Login abgelehnt" + (j.error_description ? ": " + j.error_description : ""));
  const auth = {
    access: j.access_token,
    refresh: j.refresh_token || (old && old.refresh),
    exp: Date.now() + (j.expires_in || 3600) * 1000 - 30000,
    scope: j.scope || (old && old.scope) || "",
  };
  await chrome.storage.local.set({ spAuth: auth });
  return auth;
}

async function spLogin() {
  const spClientId = (await loadSettings()).music.clientId;
  if (!spClientId) throw new Error("Spotify Client-ID fehlt.");
  const verifier = spRandom(64);
  const challenge = spB64url(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
  const redirect = chrome.identity.getRedirectURL();
  const state = spRandom(16);
  const url = "https://accounts.spotify.com/authorize?" + new URLSearchParams({
    client_id: spClientId, response_type: "code", redirect_uri: redirect,
    code_challenge_method: "S256", code_challenge: challenge, scope: SP_SCOPES, state,
  });
  const resp = await chrome.identity.launchWebAuthFlow({ url, interactive: true });
  const u = new URL(resp);
  if (u.searchParams.get("state") !== state) throw new Error("Spotify-Login: ungültige Antwort.");
  const code = u.searchParams.get("code");
  if (!code) throw new Error("Spotify-Login abgebrochen.");
  await spTokenRequest({
    grant_type: "authorization_code", code, redirect_uri: redirect,
    client_id: spClientId, code_verifier: verifier,
  });
}

async function spLogout() { await chrome.storage.local.remove(["spAuth", "spPlaylists"]); }

/* Darf Tagwerk die Playlists lesen? Verbindungen aus Tagwerk 0.8 oder älter haben diese Erlaubnis noch nicht. */
async function spCanReadPlaylists() {
  const { spAuth } = await SP_STORE("spAuth");
  return !!(spAuth && /playlist-read-private/.test(spAuth.scope || ""));
}

async function spAccessToken() {
  const { spAuth } = await SP_STORE("spAuth");
  const spClientId = (await loadSettings()).music.clientId;
  if (!spAuth) throw new Error("Spotify ist nicht verbunden.");
  if (Date.now() < spAuth.exp) return spAuth.access;
  const a = await spTokenRequest({ grant_type: "refresh_token", refresh_token: spAuth.refresh, client_id: spClientId }, spAuth);
  return a.access;
}

function spError(msg, status) { const e = new Error(msg); e.status = status; return e; }

/* Anfrage an die Web API. Liefert die Antwort als Objekt oder null (204). */
async function spCall(method, path, body) {
  const token = await spAccessToken();
  const res = await fetch("https://api.spotify.com/v1" + path, {
    method,
    headers: { Authorization: `Bearer ${token}`, ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401) { await spLogout(); throw spError("Spotify-Sitzung abgelaufen. Bitte neu verbinden.", 401); }
  if (res.status === 404) throw spError("Kein aktives Spotify-Gerät. Spotify öffnen und kurz etwas abspielen.", 404);
  if (res.status === 403) throw spError("Spotify lehnt den Befehl ab (Premium nötig oder Zugriff eingeschränkt).", 403);
  if (res.status === 429) throw spError("Spotify: zu viele Anfragen, kurz warten.", 429);
  if (!res.ok) throw spError("Spotify-Fehler " + res.status, res.status);
  if (res.status === 204) return null;
  const t = await res.text();
  try { return t ? JSON.parse(t) : null; } catch (e) { return null; }
}

/* Spielt auf dem aktiven Gerät. Ist keins aktiv, nimmt Tagwerk das erste verfügbare (z. B. die offene Spotify-App). */
async function spWithDevice(fn) {
  try { return await fn(""); }
  catch (e) {
    if (e.status !== 404) throw e;
    const d = await spCall("GET", "/me/player/devices");
    const dev = ((d && d.devices) || []).find((x) => !x.is_restricted);
    if (!dev) throw e;
    return fn(`?device_id=${encodeURIComponent(dev.id)}`);
  }
}

async function spPlay(contextUri, shuffle) {
  if (!contextUri) throw new Error("Keine Playlist hinterlegt.");
  await spWithDevice(async (q) => {
    if (shuffle) { try { await spCall("PUT", `/me/player/shuffle?state=true${q ? "&" + q.slice(1) : ""}`); } catch (e) { /* Gerät evtl. noch nicht bereit */ } }
    await spCall("PUT", "/me/player/play" + q, { context_uri: contextUri });
  });
}
async function spPause() { await spCall("PUT", "/me/player/pause"); }
async function spResume() { await spWithDevice((q) => spCall("PUT", "/me/player/play" + q)); }
async function spNext() { await spCall("POST", "/me/player/next"); }
async function spPrev() { await spCall("POST", "/me/player/previous"); }
async function spShuffle(on) { await spCall("PUT", `/me/player/shuffle?state=${on ? "true" : "false"}`); }

/* Aktueller Wiedergabestatus. null = kein aktives Gerät */
async function spGetPlayer() { return spCall("GET", "/me/player?additional_types=episode"); }

/* Eigene und gefolgte Playlists (bis 100), knapp zusammengefasst */
async function spPlaylists() {
  const out = [];
  let path = "/me/playlists?limit=50";
  for (let page = 0; page < 2 && path; page++) {
    const j = await spCall("GET", path);
    for (const p of (j && j.items) || []) {
      if (!p || !p.uri) continue;
      const imgs = p.images || [];
      // Kleinstes Bild, das noch scharf genug für eine Kachel ist
      const img = (imgs.filter((x) => !x.width || x.width >= 120).pop() || imgs[0] || {}).url || "";
      out.push({ name: String(p.name || "").slice(0, 120), uri: p.uri, img: /^https:\/\//.test(img) ? img : "" });
    }
    path = j && j.next ? j.next.replace("https://api.spotify.com/v1", "") : "";
  }
  return out;
}
