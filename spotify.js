/* Spotify-Anbindung: Login per PKCE (ohne Secret), Playlist starten und pausieren */
const SP_SCOPES = "user-modify-playback-state user-read-playback-state";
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

async function spTokenRequest(params, oldRefresh) {
  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(params),
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error("Spotify-Login abgelehnt" + (j.error_description ? ": " + j.error_description : ""));
  const auth = {
    access: j.access_token,
    refresh: j.refresh_token || oldRefresh,
    exp: Date.now() + (j.expires_in || 3600) * 1000 - 30000,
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

async function spLogout() { await chrome.storage.local.remove("spAuth"); }

async function spAccessToken() {
  const { spAuth } = await SP_STORE("spAuth");
  const spClientId = (await loadSettings()).music.clientId;
  if (!spAuth) throw new Error("Spotify ist nicht verbunden.");
  if (Date.now() < spAuth.exp) return spAuth.access;
  const a = await spTokenRequest(
    { grant_type: "refresh_token", refresh_token: spAuth.refresh, client_id: spClientId },
    spAuth.refresh
  );
  return a.access;
}

async function spCall(method, path, body) {
  const token = await spAccessToken();
  const res = await fetch("https://api.spotify.com/v1" + path, {
    method,
    headers: { Authorization: `Bearer ${token}`, ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401) { await spLogout(); throw new Error("Spotify-Sitzung abgelaufen. Bitte neu verbinden."); }
  if (res.status === 404) throw new Error("Kein aktives Spotify-Gerät. Spotify öffnen und kurz etwas abspielen.");
  if (res.status === 403) throw new Error("Spotify lehnt den Befehl ab (Premium nötig oder Zugriff eingeschränkt).");
  if (res.status === 429) throw new Error("Spotify: zu viele Anfragen, kurz warten.");
  if (!res.ok && res.status !== 204) throw new Error("Spotify-Fehler " + res.status);
}

async function spPlay(contextUri, shuffle) {
  if (!contextUri) throw new Error("Keine Playlist hinterlegt.");
  if (shuffle) { try { await spCall("PUT", "/me/player/shuffle?state=true"); } catch (e) { /* Gerät evtl. noch nicht bereit */ } }
  await spCall("PUT", "/me/player/play", { context_uri: contextUri });
}
async function spPause() { await spCall("PUT", "/me/player/pause"); }

async function spResume() { await spCall("PUT", "/me/player/play"); }
async function spNext() { await spCall("POST", "/me/player/next"); }
async function spPrev() { await spCall("POST", "/me/player/previous"); }

/* Aktueller Wiedergabestatus. null = kein aktives Gerät */
async function spGetPlayer() {
  const token = await spAccessToken();
  const res = await fetch("https://api.spotify.com/v1/me/player?additional_types=episode", {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.status === 204) return null;
  if (res.status === 401) { await spLogout(); throw new Error("Spotify-Sitzung abgelaufen. Bitte neu verbinden."); }
  if (res.status === 429) throw new Error("Spotify: zu viele Anfragen, kurz warten.");
  if (!res.ok) throw new Error("Spotify-Fehler " + res.status);
  return res.json();
}
