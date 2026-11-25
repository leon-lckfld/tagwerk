/* Spotify-Karte (linke Spalte): was gerade läuft, Steuerung und deine Playlists zum Antippen.
   Im Fokusmodus erscheint zusätzlich die schmale Leiste unten, solange etwas läuft.
   Abfrage bei Spotify: alle 5 s, solange Musik läuft und Spotify sichtbar ist, sonst alle 30 s.
   Die Playlist-Liste wird lokal zwischengespeichert (6 Stunden) und nur auf Wunsch neu geladen. */
let plBusy = false, plKeepUntil = 0, plAuthed = false, plState = null;
const PL_KEEP_MS = 10 * 60 * 1000;
const PL_FAST = 5000, PL_IDLE = 30000, PL_LISTS_TTL = 6 * 3600 * 1000;
let plWant = PL_IDLE;
const plPoller = poller(PL_IDLE, () => plPoll());
function plRate(ms) { plWant = ms; if (plPoller.running && plPoller.ms !== ms) plPoller.start(ms); }

async function plHasAuth() { const { spAuth } = await store.get("spAuth"); return !!(spAuth && spAuth.refresh); }

function plMsg(t) {
  const m = $("pl-msg"); m.textContent = t ? `Spotify: ${t}` : ""; m.hidden = !t || modVisible("player");
  $("mu-msg").textContent = t || "";
}

async function plAct(fn) {
  try { plMsg(""); await fn(); setTimeout(plPoll, 600); }
  catch (e) { plMsg(e.message); }
}

const plImg = (it) => {
  const imgs = (it.album && it.album.images) || (it.show && it.show.images) || [];
  const img = imgs.length ? (imgs.find((x) => x.width && x.width <= 300) || imgs[imgs.length - 1]).url : "";
  return /^https:\/\//.test(img) ? img : "";
};

function plShow(p) {
  plState = p;
  const it = p && p.item;
  const playing = !!(it && p.is_playing);
  const recent = !!it && (playing || Date.now() < plKeepUntil);
  const hasList = !!spParseUri(S.music.playlist);
  plRate(playing && (modVisible("player") || !$("fm").hidden) ? PL_FAST : PL_IDLE);
  dockBadge("player", "", playing);

  /* Leiste im Fokusmodus */
  $("player").hidden = !recent;
  $("pl-start").hidden = $("fm-plstart").hidden = playing || !plAuthed || !hasList;

  /* Karte */
  $("mu-now").hidden = !it;
  $("mu-idle").hidden = !!it || !plAuthed;
  if (!it && plAuthed) $("mu-idle").textContent = "Gerade läuft nichts. Tippe auf eine Playlist.";
  if (!it) return;
  const img = plImg(it);
  const title = it.name || "";
  const artist = (it.artists || []).map((a) => a.name).join(", ") || (it.show && it.show.name) || "";
  const bar = it.duration_ms ? `${Math.min(100, (p.progress_ms / it.duration_ms) * 100)}%` : "0%";
  for (const [pre, cover] of [["pl", "pl-cover"], ["mu", "mu-cover"]]) {
    if ($(cover).getAttribute("src") !== img) $(cover).src = img;
    $(cover).hidden = !img;
    $(`${pre}-title`).textContent = title;
    $(`${pre}-artist`).textContent = artist;
    $(`${pre}-bar`).style.width = bar;
  }
  setIcon($("pl-playpause"), p.is_playing ? "pause" : "play", p.is_playing ? "Pausieren" : "Abspielen");
  setIcon($("mu-pp"), p.is_playing ? "pause" : "play", p.is_playing ? "Pausieren" : "Abspielen");
  $("mu-shuffle").classList.toggle("on", !!p.shuffle_state);
  $("mu-shuffle").setAttribute("aria-pressed", String(!!p.shuffle_state));
  plMarkLists();
}

async function plPoll() {
  if (plBusy || !S) return;
  if (!S.modules.player) { $("player").hidden = true; $("pl-start").hidden = $("fm-plstart").hidden = true; return; }
  if (document.visibilityState !== "visible") return;
  plBusy = true;
  try {
    plAuthed = !!S.music.clientId && (await plHasAuth());
    if (!plAuthed) { plShow(null); return; }
    plShow(await spGetPlayer());
    plMsg("");
  } catch (e) { plMsg(e.message); }
  finally { plBusy = false; }
}

/* ---------- Playlists ---------- */
let plLists = null;

function plMarkLists() {
  const ctx = plState && plState.context && plState.context.uri;
  const focusUri = spParseUri(S.music.playlist);
  for (const li of $$("#mu-lists li")) {
    li.classList.toggle("playing", li.dataset.uri === ctx);
    li.classList.toggle("focus", li.dataset.uri === focusUri);
    const pin = li.querySelector(".mu-pin");
    if (pin) pin.setAttribute("aria-pressed", String(li.dataset.uri === focusUri));
  }
}

function plRenderLists() {
  const ul = $("mu-lists");
  ul.textContent = "";
  if (!plLists) return;
  if (!plLists.length) { ul.append(el("li", "mu-empty", "Keine Playlists gefunden.")); return; }
  for (const p of plLists) {
    const li = el("li");
    li.dataset.uri = p.uri;
    const play = el("button", "mu-pl");
    play.type = "button"; play.title = `${p.name} abspielen`;
    const art = el("span", "mu-art");
    if (p.img) { const im = document.createElement("img"); im.src = p.img; im.alt = ""; im.loading = "lazy"; im.referrerPolicy = "no-referrer"; art.append(im); }
    else art.append(ico("music"));
    play.append(art, el("span", "mu-name", p.name));
    play.addEventListener("click", () => plAct(() => spPlay(p.uri, S.music.shuffle)));
    const pin = iconBtn("target", "Als Fokus-Playlist merken (startet mit jeder Fokus-Session)", "mu-pin sm");
    pin.addEventListener("click", async () => {
      await updateSettings((s) => { s.music.playlist = p.uri; s.music.playlistName = p.name; });
      plMarkLists();
      $("mu-msg").textContent = `Fokus-Playlist: ${p.name}`;
    });
    li.append(play, pin);
    ul.append(li);
  }
  plMarkLists();
}

/* Lädt die Playlists aus dem Zwischenspeicher oder von Spotify (force = immer neu) */
async function plLoadLists(force) {
  const head = $("mu-head");
  head.hidden = !plAuthed;
  if (!plAuthed) { plLists = null; plRenderLists(); return; }
  if (!(await spCanReadPlaylists())) {
    plLists = null; plRenderLists();
    const ul = $("mu-lists");
    const li = el("li", "mu-empty");
    const b = el("button", "linkbtn", "Neu verbinden, um deine Playlists zu sehen");
    b.addEventListener("click", () => plAct(async () => { await spLogin(); await plLoadLists(true); }));
    li.append(b); ul.append(li);
    return;
  }
  const { spPlaylists: cache } = await store.get("spPlaylists");
  if (!force && cache && Date.now() - cache.ts < PL_LISTS_TTL) { plLists = cache.items; plRenderLists(); return; }
  try {
    plLists = await spPlaylists();
    await store.set({ spPlaylists: { ts: Date.now(), items: plLists } });
  } catch (e) { plMsg(e.message); if (cache) plLists = cache.items; }
  plRenderLists();
}

function plRenderSetup() {
  if (plAuthed) return;
  const box = $("mu-idle");
  box.hidden = false; box.textContent = "";
  box.append(el("div", "", S.music.clientId ? "Spotify ist nicht verbunden." : "Spotify ist noch nicht eingerichtet."));
  const b = el("button", "linkbtn", "Einstellungen öffnen");
  b.addEventListener("click", () => { curTab = "music"; openSettings(); });
  box.append(b);
}

onRender(async (s) => {
  plPoller.stop();
  if (!s.modules.player) { plMsg(""); await plPoll(); return; }
  await plPoll();
  plRenderSetup();
  plPoller.start(plWant);
  if (modVisible("player")) await plLoadLists(false);
});

/* Wird die Karte über das Symbol eingeblendet, Playlists erst dann laden */
let plWasVisible = false;
onTick(() => {
  if (!S || !S.modules.player) return;
  const v = modVisible("player");
  if (v && !plWasVisible) { plLoadLists(false); plPoll(); }
  plWasVisible = v;
});

async function plToggle() {
  const p = await spGetPlayer();
  if (p && p.is_playing) { plKeepUntil = Date.now() + PL_KEEP_MS; await spPause(); }
  else if (p && p.item) await spResume();
  else if (spParseUri(S.music.playlist)) await spPlay(spParseUri(S.music.playlist), S.music.shuffle);
  else await spResume();
}
$("pl-playpause").addEventListener("click", () => plAct(plToggle));
$("mu-pp").addEventListener("click", () => plAct(plToggle));
$("pl-next").addEventListener("click", () => plAct(spNext));
$("mu-next").addEventListener("click", () => plAct(spNext));
$("pl-prev").addEventListener("click", () => plAct(spPrev));
$("mu-prev").addEventListener("click", () => plAct(spPrev));
$("mu-shuffle").addEventListener("click", () => plAct(() => spShuffle(!(plState && plState.shuffle_state))));
$("mu-refresh").addEventListener("click", () => plLoadLists(true));
const plStartPlaylist = () => plAct(() => spPlay(spParseUri(S.music.playlist), S.music.shuffle));
$("pl-start").addEventListener("click", plStartPlaylist);
$("fm-plstart").addEventListener("click", plStartPlaylist);
/* Startet oder wechselt eine Fokus-Phase, startet oder pausiert der Hintergrund ggf. die Musik: dann gleich nachsehen */
onStorage(["pomo"], (ch) => {
  const o = ch.pomo.oldValue, n = ch.pomo.newValue;
  if (!o || !n || o.i !== n.i || o.running !== n.running || !!o.steps !== !!n.steps) setTimeout(plPoll, 1500);
});
