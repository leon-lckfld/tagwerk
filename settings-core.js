/* Einstellungen: Aufbau, Standardwerte, Migration, Prüfung und Speichern.
   Wird im Tab und im Hintergrund-Skript genutzt.

   Kompatibilität zwischen Versionen:
   - Jede Einstellungsdatei und der Speicher tragen eine Schemaversion ("v").
   - Ältere Stände werden über SETTINGS_MIGRATIONS Schritt für Schritt hochgezogen.
   - Neuere Stände werden nur mit den Feldern gelesen, die diese Version kennt.
   - sanitizeSettings() füllt fehlende Felder mit Standardwerten und verwirft Unbekanntes. */

const SETTINGS_VERSION = 3;
const SOUND_IDS = ["none", "bell", "chime", "gong", "ping", "digital", "soft", "fanfare"];
const TASK_SCOPES = ["overdue", "today", "tomorrow", "week", "nodate"];
const BG_MODES = ["unsplash", "image"];

const DEFAULT_SETTINGS = {
  v: SETTINGS_VERSION,
  meta: { updatedAt: 0 },
  general: { name: "" },
  modules: { events: true, tasks: true, focus: true },
  clock: { tz: "", hour24: true, seconds: false, world: [] },
  background: { mode: "unsplash", unsplashKey: "", query: "", dim: 35 },
  tasks: {
    token: "", scopes: ["overdue", "today"], priorities: [4, 3, 2, 1], projects: [], sort: "priority",
  },
  calendar: { sources: [], hideAllDay: false, from: 8, to: 22 },
  weather: { places: [], sun: true },
  countdown: { items: [] },
  shortcuts: { focusToggle: "F", settings: ",", quickAdd: "T", mainTask: "H", stats: "I" },
  focus: {
    mode: "sessions", sessions: 4, totalMin: 120,
    focusMin: 25, breakMin: 5, longBreakMin: 15, longEvery: 0,
    autoNext: true, notify: true, volume: 60,
    soundSession: "bell", soundBreak: "chime", soundDone: "gong",
    freedomUrl: "https://freedom.to",
    focusMode: true, breathing: "off", lockTask: true,
  },
  appearance: { accent: "orange", font: "brand" },
};

const ACCENT_IDS = ["orange", "coral", "yellow", "green", "blue", "violet"];
const FONT_IDS = ["brand", "system", "serif"];

const LEGACY_KEYS = [
  "name", "todoistToken", "unsplashKey", "query", "places", "ical", "pomoCfg",
  "spClientId", "spPlaylist", "spPlay", "spPause", "spShuffle", "freedomUrl", "updateCheck",
];

const _isObj = (x) => x !== null && typeof x === "object" && !Array.isArray(x);
const _str = (v, d = "", max = 2000) => (typeof v === "string" ? v.trim().slice(0, max) : d);
const _bool = (v, d) => (typeof v === "boolean" ? v : d);
const _enum = (v, list, d) => (list.includes(v) ? v : d);
const _num = (v, lo, hi, d) => {
  const n = Number(v);
  return v !== null && v !== "" && Number.isFinite(n) ? Math.min(hi, Math.max(lo, Math.round(n))) : d;
};
const _arr = (v) => (Array.isArray(v) ? v : []);

function sanitizeSettings(raw) {
  const D = DEFAULT_SETTINGS;
  const r = _isObj(raw) ? raw : {};
  const sec = (k) => (_isObj(r[k]) ? r[k] : {});
  const meta = sec("meta"), g = sec("general"), m = sec("modules"), c = sec("clock"), b = sec("background"),
    t = sec("tasks"), cal = sec("calendar"), w = sec("weather"), f = sec("focus"),
    cd = sec("countdown"), sc = sec("shortcuts"), ap = sec("appearance");

  const uniq = (list) => Array.from(new Set(list));
  return {
    v: SETTINGS_VERSION,
    meta: { updatedAt: _num(meta.updatedAt, 0, 9e15, 0) },
    general: { name: _str(g.name, D.general.name, 60) },
    modules: Object.fromEntries(Object.keys(D.modules).map((k) => [k, _bool(m[k], D.modules[k])])),
    clock: {
      tz: _str(c.tz, "", 64),
      hour24: _bool(c.hour24, D.clock.hour24),
      seconds: _bool(c.seconds, D.clock.seconds),
      world: _arr(c.world).filter(_isObj).slice(0, 3)
        .map((x) => ({ tz: _str(x.tz, "", 64), label: _str(x.label, "", 30) })).filter((x) => x.tz),
    },
    background: (() => {
      // Bis 0.7 gab es nur enabled (Unsplash) und useCustom (eigenes Bild)
      const mode = _enum(b.mode, BG_MODES, b.useCustom === true ? "image" : D.background.mode);
      return {
        mode, unsplashKey: _str(b.unsplashKey, "", 200), query: _str(b.query, "", 80),
        dim: _num(b.dim, 0, 100, D.background.dim),
        // Für ältere Tagwerk-Versionen, die eine Sync-Datei lesen
        enabled: mode === "unsplash", useCustom: mode === "image",
      };
    })(),
    tasks: {
      token: _str(t.token, "", 200),
      scopes: Array.isArray(t.scopes) ? uniq(t.scopes.filter((x) => TASK_SCOPES.includes(x))) : [...D.tasks.scopes],
      priorities: Array.isArray(t.priorities)
        ? uniq(t.priorities.map(Number).filter((x) => [1, 2, 3, 4].includes(x))) : [...D.tasks.priorities],
      projects: _arr(t.projects).filter((x) => typeof x === "string").slice(0, 200),
      sort: _enum(t.sort, ["priority", "date"], D.tasks.sort),
    },
    calendar: (() => {
      const from = _num(cal.from, 0, 22, D.calendar.from), to = _num(cal.to, 1, 24, D.calendar.to);
      return {
        sources: _arr(cal.sources).filter(_isObj).slice(0, 5)
          .map((x) => ({ name: _str(x.name, "", 40), url: _str(x.url, "", 2000) })).filter((x) => x.url),
        hideAllDay: _bool(cal.hideAllDay, D.calendar.hideAllDay),
        // Beginn und Ende der Tageslinie in Stunden, das Ende liegt immer nach dem Beginn
        from, to: Math.max(from + 1, to),
      };
    })(),
    weather: {
      places: _arr(w.places).filter(_isObj).slice(0, 3).map((x) => ({
        query: _str(x.query, "", 80), name: _str(x.name, "", 80), lat: Number(x.lat), lon: Number(x.lon),
      })).filter((x) => x.name && Number.isFinite(x.lat) && Number.isFinite(x.lon)
        && Math.abs(x.lat) <= 90 && Math.abs(x.lon) <= 180),
      sun: _bool(w.sun, D.weather.sun),
    },
    appearance: { accent: _enum(ap.accent, ACCENT_IDS, D.appearance.accent), font: _enum(ap.font, FONT_IDS, D.appearance.font) },
    countdown: {
      items: _arr(cd.items).filter(_isObj).slice(0, 3)
        .map((x) => ({ label: _str(x.label, "", 40), date: /^\d{4}-\d{2}-\d{2}$/.test(x.date) ? x.date : "" })).filter((x) => x.date),
    },
    shortcuts: Object.fromEntries(Object.keys(D.shortcuts).map((k) => [k, typeof sc[k] === "string" ? _str(sc[k], "", 30) : D.shortcuts[k]])),
    focus: {
      mode: _enum(f.mode, ["sessions", "total"], D.focus.mode),
      sessions: _num(f.sessions, 1, 24, D.focus.sessions),
      totalMin: _num(f.totalMin, 5, 720, D.focus.totalMin),
      focusMin: _num(f.focusMin, 1, 180, D.focus.focusMin),
      breakMin: _num(f.breakMin, 1, 60, D.focus.breakMin),
      longBreakMin: _num(f.longBreakMin, 1, 90, D.focus.longBreakMin),
      longEvery: _num(f.longEvery, 0, 12, D.focus.longEvery),
      autoNext: _bool(f.autoNext, D.focus.autoNext),
      notify: _bool(f.notify, D.focus.notify),
      volume: _num(f.volume, 0, 100, D.focus.volume),
      soundSession: _enum(f.soundSession, SOUND_IDS, D.focus.soundSession),
      soundBreak: _enum(f.soundBreak, SOUND_IDS, D.focus.soundBreak),
      soundDone: _enum(f.soundDone, SOUND_IDS, D.focus.soundDone),
      freedomUrl: _str(f.freedomUrl, D.focus.freedomUrl, 300),
      focusMode: _bool(f.focusMode, D.focus.focusMode),
      breathing: _enum(f.breathing, ["off", "manual", "suggest"], D.focus.breathing),
      lockTask: _bool(f.lockTask, D.focus.lockTask),
    },
  };
}

/* Schrittweise Migration. Neue Schemaversion = neuen Eintrag hinzufügen, z. B.
   2: (o) => ({ ...o, v: 3, ... }) und SETTINGS_VERSION erhöhen. */
const SETTINGS_MIGRATIONS = {
  // Ältester Stand (Tagwerk 0.1 bis 0.4): lose Einzelwerte im Speicher
  0: (o) => ({
    v: 1,
    general: { name: o.name },
    background: { unsplashKey: o.unsplashKey, query: o.query },
    tasks: { token: o.todoistToken },
    calendar: { sources: o.ical ? [{ name: "Kalender", url: o.ical }] : [] },
    weather: { places: o.places },
    focus: {
      focusMin: o.pomoCfg && o.pomoCfg.focusMin,
      breakMin: o.pomoCfg && o.pomoCfg.shortMin,
      longBreakMin: o.pomoCfg && o.pomoCfg.longMin,
      sessions: o.pomoCfg && o.pomoCfg.rounds,
      autoNext: o.pomoCfg && o.pomoCfg.autoNext,
      freedomUrl: o.freedomUrl,
    },
  }),
  // Tagwerk 0.9: Elemente konnten "versteckt" sein (Symbol am Rand). Das gibt es nicht mehr,
  // versteckte Elemente werden ausgeschaltet. Die Felder für Symbolleiste, Spotify und Notizen entfallen.
  1: (o) => {
    const { dock, music, notes, joplin, ...rest } = o;
    const modules = { ...(_isObj(o.modules) ? o.modules : {}) };
    if (_isObj(dock)) for (const [k, st] of Object.entries(dock)) if (st === "hidden") modules[k] = false;
    return { ...rest, v: 2, modules };
  },
  // Neues Design: feste Startseite, immer ein Hintergrundbild, Akzentfarbe statt Farbthema.
  // Wegfallende Felder verwirft sanitizeSettings. "Alle offenen Aufgaben" wird zu allen Zeiträumen.
  2: (o) => {
    const t = _isObj(o.tasks) ? o.tasks : {};
    return { ...o, v: 3, tasks: t.allOpen === true ? { ...t, scopes: [...TASK_SCOPES] } : t };
  },
};

function migrateSettings(obj) {
  let o = _isObj(obj) ? obj : {};
  let v = Number.isInteger(o.v) ? o.v : 1;
  if (v > SETTINGS_VERSION) return { obj: o, newer: true };
  while (v < SETTINGS_VERSION) {
    const step = SETTINGS_MIGRATIONS[v];
    if (!step) break;
    o = step(o);
    v = o.v;
  }
  return { obj: o, newer: false };
}

async function loadSettings() {
  const st = await store.get(["settings", ...LEGACY_KEYS]);
  if (st.settings) return sanitizeSettings(migrateSettings(st.settings).obj);
  if (LEGACY_KEYS.some((k) => st[k] !== undefined)) {
    const s = sanitizeSettings(migrateSettings({ v: 0, ...st }).obj);
    s.meta.updatedAt = Date.now();
    await store.set({ settings: s });
    await store.remove(LEGACY_KEYS);
    return s;
  }
  return sanitizeSettings({});
}

async function saveSettings(s, opts = {}) {
  const clean = sanitizeSettings(s);
  if (opts.touch !== false) clean.meta.updatedAt = Date.now();
  await store.set({ settings: clean });
  return clean;
}

if (typeof module !== "undefined") {
  module.exports = { DEFAULT_SETTINGS, sanitizeSettings, migrateSettings, SETTINGS_VERSION, SETTINGS_MIGRATIONS };
}
