/* Spotify-Minispieler unten links */
let plTimer = null, plBusy = false, plLastMsg = "";

async function plHasAuth() { const { spAuth } = await store.get("spAuth"); return !!(spAuth && spAuth.refresh); }

function plMsg(t) { $("pl-msg").textContent = t || ""; }

async function plAct(fn) {
  try { plMsg(""); await fn(); setTimeout(plPoll, 500); }
  catch (e) { plMsg(e.message); }
}

function plShow(p) {
  const has = p && p.item;
  $("pl-now").hidden = !has;
  $("pl-idle").hidden = !!has;
  if (!has) return;
  const it = p.item;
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
  if (plBusy || !S || !S.modules.player) return;
  if (document.visibilityState !== "visible") return;
  plBusy = true;
  try {
    if (!S.music.clientId || !(await plHasAuth())) {
      $("pl-connect").hidden = false; $("pl-now").hidden = true; $("pl-idle").hidden = true;
      return;
    }
    $("pl-connect").hidden = true;
    plShow(await spGetPlayer());
    plMsg("");
  } catch (e) { plMsg(e.message); }
  finally { plBusy = false; }
}

onRender(async (s) => {
  clearInterval(plTimer);
  $("pl-start").hidden = !spParseUri(s.music.playlist);
  if (!s.modules.player) return;
  await plPoll();
  plTimer = setInterval(plPoll, 5000);
});

$("pl-connect-btn").addEventListener("click", async () => {
  if (!S.music.clientId) { plMsg("Erst Client-ID in den Einstellungen unter Musik eintragen."); return; }
  try { await spLogin(); await plPoll(); } catch (e) { plMsg(e.message); }
});
$("pl-playpause").addEventListener("click", () => plAct(async () => {
  const p = await spGetPlayer();
  if (p && p.is_playing) await spPause(); else await spResume();
}));
$("pl-next").addEventListener("click", () => plAct(spNext));
$("pl-prev").addEventListener("click", () => plAct(spPrev));
$("pl-start").addEventListener("click", () => plAct(() => spPlay(spParseUri(S.music.playlist), S.music.shuffle)));
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") plPoll(); });
