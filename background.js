/* Besitzer des Fokus-Zustands: Timer, Phasenwechsel, Benachrichtigungen, Signaltöne. */
importScripts("safe.js", "settings-core.js", "plan.js");

const get = (k) => store.get(k);
store.sealAll().catch((e) => console.error(e)); // Bestand früherer Versionen verschlüsseln

/* Alle Änderungen am Fokus-Zustand laufen nacheinander. So können sich Alarm, mehrere Tabs und
   der Neustart nicht gegenseitig überschreiben, und eine Session zählt nur einmal. */
let queue = Promise.resolve();
function serial(fn) {
  const r = queue.then(fn);
  queue = r.catch(() => {});
  return r;
}

async function setAlarm(st) {
  if (st && st.running && st.endsAt) await chrome.alarms.create("pomo", { when: st.endsAt });
  else await chrome.alarms.clear("pomo");
}
/* extra wird im selben Schreibvorgang gespeichert (Statistik) */
async function setState(st, extra = {}) {
  await store.set({ ...extra, pomo: st });
  await setAlarm(st);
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

/* Statistik: Nur vollständig durchlaufene Fokus-Sessions zählen */
function dayKey(d = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
async function focusLogWith({ at, min }) {
  const { focusLog = {} } = await get("focusLog");
  const k = dayKey(new Date(at));
  const cur = focusLog[k] || { s: 0, m: 0 };
  focusLog[k] = { s: cur.s + 1, m: cur.m + min };
  const keep = Object.keys(focusLog).sort().slice(-400);
  const out = {};
  for (const x of keep) out[x] = focusLog[x];
  return out;
}

/* Hinweis und Ton zum Ende einer Phase */
async function announce(st, s) {
  const cur = st.steps[st.i], next = st.steps[st.i + 1];
  const nSess = st.steps.filter((x) => x.type === "focus").length;
  const doneSess = st.steps.slice(0, st.i + 1).filter((x) => x.type === "focus").length;
  if (!next) {
    const total = st.steps.reduce((a, x) => a + x.min, 0);
    notify("Fokuszeitraum beendet", `${nSess} ${nSess === 1 ? "Session" : "Sessions"} in ${fmtMinutes(total)} geschafft.`, s);
    await playBg(s.focus.soundDone, s);
  } else if (cur.type === "focus") {
    notify(`Session ${doneSess} von ${nSess} geschafft`, `Jetzt ${next.min} Minuten Pause.`, s);
    await playBg(s.focus.soundSession, s);
  } else {
    notify("Pause vorbei", `Session ${doneSess + 1} von ${nSess} beginnt.`, s);
    await playBg(s.focus.soundBreak, s);
  }
}

/* Schließt eine abgelaufene Phase ab. Läuft sie noch, wird ein fehlender Alarm neu gestellt:
   Der Browser kann Alarme beim Neustart verlieren. Nur innerhalb von serial() aufrufen. */
async function settle() {
  const { pomo: st } = await get("pomo");
  if (!st || !st.steps || !st.running) return;
  if (!pomoDue(st, Date.now())) {
    const a = await chrome.alarms.get("pomo");
    if (!a || Math.abs(a.scheduledTime - st.endsAt) > 1000) await setAlarm(st);
    return;
  }
  const s = await loadSettings();
  const { state, counted } = pomoStep(st, Date.now(), true, s.focus.autoNext);
  await setState(state, counted ? { focusLog: await focusLogWith(counted) } : {});
  announce(st, s).catch(() => {}); // nicht abwarten, sonst blockiert der Ton die nächste Aktion
}

/* i ist die Phase, die der Tab beim Klick angezeigt hat. Ist sie schon vorbei, gilt der Klick nicht mehr. */
async function handle(action, i) {
  await settle();
  const { pomo: st } = await get("pomo");
  const active = !!(st && st.steps);
  const stale = active && i !== undefined && i !== st.i;
  switch (action) {
    case "start": {
      if (active) return; // läuft schon, zum Beispiel in einem anderen Tab gestartet
      const s = await loadSettings();
      return setState(pomoPhase(buildPlan(s.focus).steps, 0, true, Date.now()));
    }
    case "pause":
      if (active && !stale && st.running) {
        return setState({ ...st, running: false, fresh: false, left: Math.max(0, st.endsAt - Date.now()), endsAt: null });
      }
      return;
    case "resume":
      if (active && !stale && !st.running) {
        return setState({ ...st, running: true, endsAt: Date.now() + st.left, left: null, fresh: false });
      }
      return;
    case "stop":
      return setState({ steps: null, running: false });
    case "skip":
      if (active && !stale) return setState(pomoStep(st, Date.now(), false, true).state);
  }
}

chrome.runtime.onMessage.addListener((msg, _sender, send) => {
  if (msg && msg.type === "pomo") {
    serial(() => handle(msg.action, msg.i)).then(() => send({ ok: true }), (e) => send({ ok: false, error: String(e) }));
    return true;
  }
});
chrome.alarms.onAlarm.addListener((a) => { if (a.name === "pomo") return serial(settle); });
/* Der Listener weckt das Skript beim Browserstart, der Aufruf darunter prüft bei jedem Start des Skripts. */
chrome.runtime.onStartup.addListener(() => {});
serial(settle);

/* Beim ersten Installieren öffnet sich die Einführung.
   Nach einem Update räumt Tagwerk Daten früherer Versionen auf (Spotify-Anmeldung, Notiz-Entwurf, Update-Abfrage). */
chrome.runtime.onInstalled.addListener(async (d) => {
  if (d.reason === "update") store.remove(["spAuth", "spPlaylists", "spStatus", "noteDraft", "updateCache", "updateDismissed"]);
  if (d.reason !== "install") return;
  const { settings } = await get("settings");
  if (settings) return; // Es gibt schon Einstellungen, also keine Einführung
  chrome.tabs.create({ url: chrome.runtime.getURL("onboarding.html") });
});
