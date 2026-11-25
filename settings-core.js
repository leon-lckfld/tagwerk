/* Einstellungen: Aufbau, Standardwerte, Migration, Prüfung und Speichern.
   Wird im Tab und im Hintergrund-Skript genutzt.

   Kompatibilität zwischen Versionen:
   - Jede Einstellungsdatei und der Speicher tragen eine Schemaversion ("v").
   - Ältere Stände werden über SETTINGS_MIGRATIONS Schritt für Schritt hochgezogen.
   - Neuere Stände werden nur mit den Feldern gelesen, die diese Version kennt.
   - sanitizeSettings() füllt fehlende Felder mit Standardwerten und verwirft Unbekanntes. */

const SETTINGS_VERSION = 1;
const SOUND_IDS = ["none", "bell", "chime", "gong", "ping", "digital", "soft", "fanfare"];
const TASK_SCOPES = ["overdue", "today", "tomorrow", "week", "nodate"];
const CAL_VIEWS = ["full", "normal", "compact"];
const BG_MODES = ["theme", "color", "unsplash", "image"];

const DEFAULT_SETTINGS = {
  v: SETTINGS_VERSION,
  meta: { updatedAt: 0 },
  general: { name: "", updateCheck: true },
  modules: { clock: true, main: true, tasks: true, events: true, weather: true, focus: true, player: true, notes: true, countdown: true },
  // Eingeschaltete Elemente sind entweder immer eingeblendet ("shown") oder hinter einem Symbol am Rand versteckt ("hidden").
  // Ausgeschaltet bleibt modules.<id> = false, damit ältere Versionen die Auswahl weiter verstehen.
  dock: { clock: "shown", main: "shown", tasks: "hidden", events: "hidden", weather: "hidden", focus: "hidden", player: "hidden", notes: "hidden", countdown: "hidden" },
  clock: { tz: "", hour24: true, seconds: false, date: true, world: [] },
  background: { mode: "unsplash", color: "#ffffff", unsplashKey: "", query: "" },
  tasks: {
    token: "", scopes: ["overdue", "today"], allOpen: false,
    priorities: [4, 3, 2, 1], projects: [], showProject: true, max: 6, sort: "priority", quickAdd: true,
  },
  calendar: { sources: [], hideAllDay: false, view: "normal" },
  weather: { places: [], sun: true },
  countdown: { items: [] },
  notes: { obsidian: "off", vault: "", folder: "", frontmatter: true },
  joplin: { token: "", port: 41184, folderId: "", folderName: "" },
  shortcuts: { focusToggle: "F", settings: ",", quickAdd: "T", note: "N", mainTask: "H", stats: "I" },
  focus: {
    mode: "sessions", sessions: 4, totalMin: 120,
    focusMin: 25, breakMin: 5, longBreakMin: 15, longEvery: 0,
    autoNext: true, notify: true, volume: 60,
    soundSession: "bell", soundBreak: "chime", soundDone: "gong",
    freedomUrl: "https://freedom.to",
    focusMode: true, breathing: "off", lockTask: true,
  },
  appearance: { theme: "dark", font: "theme", custom: { bg1: "#1b2230", bg2: "#2b3a55", fg: "#ffffff", accent: "#7cc4ff", tone: "dark" } },
  music: { clientId: "", playlist: "", playlistName: "", playOnFocus: true, pauseOnBreak: true, shuffle: false },
};

const THEME_IDS = ["dark", "light", "hacker", "cleangirl", "football", "minimal", "ocean", "sunset", "custom"];
const FONT_IDS = ["theme", "brand", "system", "mono", "serif", "rounded", "display"];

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
    t = sec("tasks"), cal = sec("calendar"), w = sec("weather"), f = sec("focus"), mu = sec("music"),
    cd = sec("countdown"), dk = sec("dock"), jp = sec("joplin"), sc = sec("shortcuts"), nt = sec("notes"), ap = sec("appearance"), cu = _isObj(ap.custom) ? ap.custom : {};
  const _hex = (v, d) => (typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v) ? v.toLowerCase() : d);

  const uniq = (list) => Array.from(new Set(list));
  return {
    v: SETTINGS_VERSION,
    meta: { updatedAt: _num(meta.updatedAt, 0, 9e15, 0) },
    general: { name: _str(g.name, D.general.name, 60), updateCheck: _bool(g.updateCheck, D.general.updateCheck) },
    modules: Object.fromEntries(Object.keys(D.modules).map((k) => [k, _bool(m[k], D.modules[k])])),
    dock: Object.fromEntries(Object.keys(D.dock).map((k) => [k, _enum(dk[k], ["shown", "hidden"], D.dock[k])])),
    clock: {
      tz: _str(c.tz, "", 64),
      hour24: _bool(c.hour24, D.clock.hour24),
      seconds: _bool(c.seconds, D.clock.seconds),
      date: _bool(c.date, D.clock.date),
      world: _arr(c.world).filter(_isObj).slice(0, 3)
        .map((x) => ({ tz: _str(x.tz, "", 64), label: _str(x.label, "", 30) })).filter((x) => x.tz),
    },
    background: (() => {
      // Bis 0.7 gab es nur enabled (Unsplash) und useCustom (eigenes Bild)
      const legacy = b.useCustom === true ? "image" : b.enabled === false ? "theme" : D.background.mode;
      const mode = _enum(b.mode, BG_MODES, legacy);
      return {
        mode, color: _hex(b.color, D.background.color),
        unsplashKey: _str(b.unsplashKey, "", 200),
        query: _str(b.query, "", 80),
        // Für ältere Tagwerk-Versionen, die eine Sync-Datei lesen
        enabled: mode === "unsplash", useCustom: mode === "image",
      };
    })(),
    tasks: {
      token: _str(t.token, "", 200),
      scopes: Array.isArray(t.scopes) ? uniq(t.scopes.filter((x) => TASK_SCOPES.includes(x))) : [...D.tasks.scopes],
      allOpen: _bool(t.allOpen, D.tasks.allOpen),
      priorities: Array.isArray(t.priorities)
        ? uniq(t.priorities.map(Number).filter((x) => [1, 2, 3, 4].includes(x))) : [...D.tasks.priorities],
      projects: _arr(t.projects).filter((x) => typeof x === "string").slice(0, 200),
      showProject: _bool(t.showProject, D.tasks.showProject),
      max: _num(t.max, 1, 50, D.tasks.max),
      sort: _enum(t.sort, ["priority", "date"], D.tasks.sort),
      quickAdd: _bool(t.quickAdd, D.tasks.quickAdd),
    },
    calendar: {
      sources: _arr(cal.sources).filter(_isObj).slice(0, 5)
        .map((x) => ({ name: _str(x.name, "", 40), url: _str(x.url, "", 2000) })).filter((x) => x.url),
      hideAllDay: _bool(cal.hideAllDay, D.calendar.hideAllDay),
      view: _enum(cal.view, CAL_VIEWS, D.calendar.view),
    },
    weather: {
      places: _arr(w.places).filter(_isObj).slice(0, 3).map((x) => ({
        query: _str(x.query, "", 80), name: _str(x.name, "", 80), lat: Number(x.lat), lon: Number(x.lon),
      })).filter((x) => x.name && Number.isFinite(x.lat) && Number.isFinite(x.lon)
        && Math.abs(x.lat) <= 90 && Math.abs(x.lon) <= 180),
      sun: _bool(w.sun, D.weather.sun),
    },
    appearance: {
      theme: _enum(ap.theme, THEME_IDS, D.appearance.theme),
      font: _enum(ap.font, FONT_IDS, D.appearance.font),
      custom: {
        bg1: _hex(cu.bg1, D.appearance.custom.bg1), bg2: _hex(cu.bg2, D.appearance.custom.bg2),
        fg: _hex(cu.fg, D.appearance.custom.fg), accent: _hex(cu.accent, D.appearance.custom.accent),
        tone: _enum(cu.tone, ["dark", "light"], D.appearance.custom.tone),
      },
    },
    countdown: {
      items: _arr(cd.items).filter(_isObj).slice(0, 3)
        .map((x) => ({ label: _str(x.label, "", 40), date: /^\d{4}-\d{2}-\d{2}$/.test(x.date) ? x.date : "" })).filter((x) => x.date),
    },
    notes: {
      obsidian: _enum(nt.obsidian, ["off", "folder", "uri"], D.notes.obsidian),
      vault: _str(nt.vault, "", 100), folder: _str(nt.folder, "", 200).replace(/^[\/\\]+|[\/\\]+$/g, ""),
      frontmatter: _bool(nt.frontmatter, D.notes.frontmatter),
    },
    joplin: {
      token: _str(jp.token, "", 200),
      port: _num(jp.port, 1, 65535, D.joplin.port),
      folderId: _str(jp.folderId, "", 64),
      folderName: _str(jp.folderName, "", 100),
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
      freedomUrl: _str(f.freedomUrl, D.focus.freedomUrl, 300) || D.focus.freedomUrl,
      focusMode: _bool(f.focusMode, D.focus.focusMode),
      breathing: _enum(f.breathing, ["off", "manual", "suggest"], D.focus.breathing),
      lockTask: _bool(f.lockTask, D.focus.lockTask),
    },
    music: {
      clientId: _str(mu.clientId, "", 100),
      playlist: _str(mu.playlist, "", 300),
      playlistName: _str(mu.playlistName, "", 120),
      playOnFocus: _bool(mu.playOnFocus, D.music.playOnFocus),
      pauseOnBreak: _bool(mu.pauseOnBreak, D.music.pauseOnBreak),
      shuffle: _bool(mu.shuffle, D.music.shuffle),
    },
  };
}

/* Schrittweise Migration. Neue Schemaversion = neuen Eintrag hinzufügen, z. B.
   1: (o) => ({ ...o, v: 2, ... }) und SETTINGS_VERSION erhöhen. */
const SETTINGS_MIGRATIONS = {
  // Ältester Stand (Tagwerk 0.1 bis 0.4): lose Einzelwerte im Speicher
  0: (o) => ({
    v: 1,
    general: { name: o.name, updateCheck: o.updateCheck },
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
    music: {
      clientId: o.spClientId, playlist: o.spPlaylist,
      playOnFocus: o.spPlay, pauseOnBreak: o.spPause, shuffle: o.spShuffle,
    },
  }),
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
  const st = await chrome.storage.local.get(["settings", ...LEGACY_KEYS]);
  if (st.settings) return sanitizeSettings(migrateSettings(st.settings).obj);
  if (LEGACY_KEYS.some((k) => st[k] !== undefined)) {
    const s = sanitizeSettings(migrateSettings({ v: 0, ...st }).obj);
    s.meta.updatedAt = Date.now();
    await chrome.storage.local.set({ settings: s });
    await chrome.storage.local.remove(LEGACY_KEYS);
    return s;
  }
  return sanitizeSettings({});
}

async function saveSettings(s, opts = {}) {
  const clean = sanitizeSettings(s);
  if (opts.touch !== false) clean.meta.updatedAt = Date.now();
  await chrome.storage.local.set({ settings: clean });
  return clean;
}

if (typeof module !== "undefined") {
  module.exports = { DEFAULT_SETTINGS, sanitizeSettings, migrateSettings, SETTINGS_VERSION, SETTINGS_MIGRATIONS };
}
