/* Spotify: schmale Leiste oben in der Mitte, nur sichtbar, solange etwas läuft.
   Wer hier pausiert, behält die Leiste noch eine Weile, um weiterzuspielen.
   Verbinden geht über die Einstellungen (Reiter Musik), die Playlist startet über den Fokus-Kasten.
   Abfrage bei Spotify: alle 5 s, solange Musik läuft, sonst alle 30 s. Beim Start oder Wechsel einer Fokus-Phase sofort. */
let plBusy = false, plKeepUntil = 0, plAuthed = false;
const PL_KEEP_MS = 10 * 60 * 1000;
const PL_FAST = 5000, PL_IDLE = 30000;
let plWant = PL_IDLE;
const plPoller = poller(PL_IDLE, () => plPoll());
function plRate(ms) { plWant = ms; if (plPoller.running && plPoller.ms !== ms) plPoller.start(ms); }

async function plHasAuth() { const { spAuth } = await store.get("spAuth"); return !!(spAuth && spAuth.refresh); }

function plMsg(t) { const m = $("pl-msg"); m.textContent = t ? `Spotify: ${t}` : ""; m.hidden = !t; }

async function plAct(fn) {
  try { plMsg(""); await fn(); setTimeout(plPoll, 500); }
  catch (e) { plMsg(e.message); }
}

function plShow(p) {
  const it = p && p.item;
  const show = !!it && (p.is_playing || Date.now() < plKeepUntil);
  $("player").hidden = !show;
  plRate(show ? PL_FAST : PL_IDLE);
  $("pl-start").hidden = $("fm-plstart").hidden = show || !plAuthed || !S.modules.player || !spParseUri(S.music.playlist);
  if (!show) return;
  const imgs = (it.album && it.album.images) || (it.show && it.show.images) || [];
  const img = imgs.length ? imgs[imgs.length - 1].url : "";
  $("pl-cover").src = /^https:\/\//.test(img) ? img : "";
  $("pl-cover").hidden = !img;
  $("pl-title").textContent = it.name || "";
  $("pl-artist").textContent = (it.artists || []).map((a) => a.name).join(", ") || (it.show && it.show.name) || "";
  $("pl-playpause").textContent = p.is_playing ? "⏸" : "▶";
  $("pl-bar").style.width = it.duration_ms ? `${Math.min(100, (p.progress_ms / it.duration_ms) * 100)}%` : "0%";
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

onRender(async (s) => {
  plPoller.stop();
  if (!s.modules.player) { plMsg(""); await plPoll(); return; }
  await plPoll();
  plPoller.start(plWant);
});

$("pl-playpause").addEventListener("click", () => plAct(async () => {
  const p = await spGetPlayer();
  if (p && p.is_playing) { plKeepUntil = Date.now() + PL_KEEP_MS; await spPause(); }
  else await spResume();
}));
$("pl-next").addEventListener("click", () => plAct(spNext));
$("pl-prev").addEventListener("click", () => plAct(spPrev));
const plStartPlaylist = () => plAct(() => spPlay(spParseUri(S.music.playlist), S.music.shuffle));
$("pl-start").addEventListener("click", plStartPlaylist);
$("fm-plstart").addEventListener("click", plStartPlaylist);
/* Startet oder wechselt eine Fokus-Phase, startet oder pausiert der Hintergrund ggf. die Musik: dann gleich nachsehen */
onStorage(["pomo"], (ch) => {
  const o = ch.pomo.oldValue, n = ch.pomo.newValue;
  if (!o || !n || o.i !== n.i || o.running !== n.running || !!o.steps !== !!n.steps) setTimeout(plPoll, 1500);
});
