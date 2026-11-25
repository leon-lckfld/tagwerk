/* Besitzer des Fokus-Zustands: Timer, Phasenwechsel, Benachrichtigungen, Signaltöne, Spotify-Hooks. */
importScripts("settings-core.js", "plan.js", "spotify.js");

const get = (k) => chrome.storage.local.get(k);

async function setState(st) {
  await chrome.storage.local.set({ pomo: st });
  if (st.running && st.endsAt) chrome.alarms.create("pomo", { when: st.endsAt });
  else chrome.alarms.clear("pomo");
}

function notify(title, message, s) {
  if (!s.focus.notify) return;
  chrome.notifications.create({ type: "basic", iconUrl: "icon128.png", title, message });
}

async function ensureOffscreen() {
  if (!chrome.offscreen) return false;
  const existing = chrome.runtime.getContexts
    ? await chrome.runtime.getContexts({ contextTypes: ["OFFSCREEN_DOCUMENT"] }) : [];
  if (!existing.length) {
    await chrome.offscreen.createDocument({
      url: "offscreen.html", reasons: ["AUDIO_PLAYBACK"],
      justification: "Signalton am Ende einer Fokus-Phase abspielen",
    });
  }
  return true;
}

async function playBg(name, s) {
  if (!name || name === "none") return;
  try {
    if (await ensureOffscreen()) {
      await chrome.runtime.sendMessage({ type: "offscreen-play", name, volume: s.focus.volume }).catch(() => {});
    }
  } catch (e) { /* Ton ist nur ein Zusatz, der Timer läuft trotzdem weiter */ }
}

/* kind: "focus" startet bzw. setzt die Musik fort, alles andere pausiert sie */
async function musicHook(kind, s, first) {
  const { spAuth } = await get("spAuth");
  if (!spAuth) return;
  try {
    if (kind === "focus") {
      if (s.music.playOnFocus && s.music.playlist) {
        if (first) await spPlay(spParseUri(s.music.playlist), s.music.shuffle);
        else await spResume();
      }
    } else if (s.music.pauseOnBreak) {
      await spPause();
    }
    await chrome.storage.local.remove("spStatus");
  } catch (e) {
    await chrome.storage.local.set({ spStatus: { msg: e.message, ts: Date.now() } });
  }
}

/* Statistik: Nur vollständig durchlaufene Fokus-Sessions zählen */
function dayKey(d = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
async function recordFocus(min) {
  const { focusLog = {} } = await get("focusLog");
  const k = dayKey();
  const cur = focusLog[k] || { s: 0, m: 0 };
  focusLog[k] = { s: cur.s + 1, m: cur.m + min };
  const keep = Object.keys(focusLog).sort().slice(-400);
  const out = {};
  for (const x of keep) out[x] = focusLog[x];
  await chrome.storage.local.set({ focusLog: out });
}

async function enter(steps, i, run, s) {
  const step = steps[i];
  await setState({
    steps, i, running: run, fresh: !run,
    endsAt: run ? Date.now() + step.min * 60000 : null,
    left: run ? null : step.min * 60000,
  });
  if (run) await musicHook(step.type === "focus" ? "focus" : "break", s, i === 0);
}

async function advance(fromAlarm) {
  const s = await loadSettings();
  const { pomo: st } = await get("pomo");
  if (!st || !st.steps) return;
  const cur = st.steps[st.i], next = st.steps[st.i + 1];
  const nSess = st.steps.filter((x) => x.type === "focus").length;
  const doneSess = st.steps.slice(0, st.i + 1).filter((x) => x.type === "focus").length;
  if (fromAlarm && cur.type === "focus") await recordFocus(cur.min);

  if (!next) {
    const total = st.steps.reduce((a, x) => a + x.min, 0);
    await setState({ steps: null, running: false, lastDone: { at: Date.now(), sessions: nSess, minutes: total } });
    if (fromAlarm) {
      notify("Fokuszeitraum beendet", `${nSess} ${nSess === 1 ? "Session" : "Sessions"} in ${fmtMinutes(total)} geschafft.`, s);
      await playBg(s.focus.soundDone, s);
    }
    await musicHook("break", s, false);
    return;
  }
  if (fromAlarm) {
    if (cur.type === "focus") {
      notify(`Session ${doneSess} von ${nSess} geschafft`, `Jetzt ${next.min} Minuten Pause.`, s);
      await playBg(s.focus.soundSession, s);
    } else {
      notify("Pause vorbei", `Session ${doneSess + 1} von ${nSess} beginnt.`, s);
      await playBg(s.focus.soundBreak, s);
    }
  }
  await enter(st.steps, st.i + 1, fromAlarm ? s.focus.autoNext : true, s);
}

async function handle(action) {
  const { pomo: st } = await get("pomo");
  switch (action) {
    case "start": {
      const s = await loadSettings();
      return enter(buildPlan(s.focus).steps, 0, true, s);
    }
    case "pause":
      if (st && st.steps && st.running) {
        return setState({ ...st, running: false, fresh: false, left: Math.max(0, st.endsAt - Date.now()), endsAt: null });
      }
      return;
    case "resume":
      if (st && st.steps && !st.running) {
        await setState({ ...st, running: true, endsAt: Date.now() + st.left, left: null, fresh: false });
        if (st.fresh) {
          const s = await loadSettings();
          await musicHook(st.steps[st.i].type === "focus" ? "focus" : "break", s, st.i === 0);
        }
      }
      return;
    case "stop": {
      const s = await loadSettings();
      await setState({ steps: null, running: false });
      return musicHook("break", s, false);
    }
    case "skip":
      return advance(false);
  }
}

chrome.runtime.onMessage.addListener((msg, _sender, send) => {
  if (msg && msg.type === "pomo") {
    handle(msg.action).then(() => send({ ok: true }), (e) => send({ ok: false, error: String(e) }));
    return true;
  }
});
chrome.alarms.onAlarm.addListener((a) => { if (a.name === "pomo") advance(true); });

/* Beim ersten Installieren öffnet sich die Einführung */
chrome.runtime.onInstalled.addListener(async (d) => {
  if (d.reason !== "install") return;
  const { settings } = await get("settings");
  if (settings) return; // Es gibt schon Einstellungen, also keine Einführung
  chrome.tabs.create({ url: chrome.runtime.getURL("onboarding.html") });
});
