/* Einstellungsdialog: Bausteine, Reiterliste und Dialog. Alle Änderungen liegen in einem Entwurf und werden erst mit "Speichern" übernommen.
   Die einzelnen Reiter stehen in settings/*.js und tragen sich in BUILD ein. */
let D = null;          // Entwurf
let D0 = null;         // Stand beim Öffnen
let curTab = "general";
let projectList = null;

const getPath = (o, p) => p.split(".").reduce((a, k) => (a == null ? a : a[k]), o);
function setPath(o, p, v) { const ks = p.split("."); const last = ks.pop(); ks.reduce((a, k) => a[k], o)[last] = v; }

/* ---------- Bausteine ---------- */
function field(label, control, hint) {
  const w = el("div", "field");
  const l = el("label", "lbl", label);
  w.append(l, control);
  if (hint) w.append(el("div", "hint-text", hint));
  return w;
}
function text(path, o = {}) {
  const i = document.createElement("input");
  i.type = o.type || "text"; i.value = getPath(D, path) || "";
  if (o.placeholder) i.placeholder = o.placeholder;
  i.autocomplete = "off"; i.spellcheck = false;
  i.addEventListener("input", () => setPath(D, path, i.value));
  return i;
}
function number(path, min, max, after) {
  const i = document.createElement("input");
  i.type = "number"; i.min = min; i.max = max; i.value = getPath(D, path);
  i.addEventListener("input", () => {
    const n = Math.round(Number(i.value));
    if (Number.isFinite(n) && i.value !== "") setPath(D, path, Math.min(max, Math.max(min, n)));
    if (after) after();
  });
  i.addEventListener("blur", () => { i.value = getPath(D, path); });
  return i;
}
function check(path, label, after) {
  const l = el("label", "chk");
  const i = document.createElement("input");
  i.type = "checkbox"; i.checked = !!getPath(D, path);
  i.addEventListener("change", () => { setPath(D, path, i.checked); if (after) after(); });
  l.append(i, el("span", "", label));
  return l;
}
function select(path, options, after) {
  const s = document.createElement("select");
  for (const [v, t] of options) { const o = document.createElement("option"); o.value = v; o.textContent = t; s.append(o); }
  s.value = String(getPath(D, path));
  s.addEventListener("change", () => { const cur = getPath(D, path); setPath(D, path, typeof cur === "number" ? Number(s.value) : s.value); if (after) after(); });
  return s;
}
/* Mehrfachauswahl für Arrays. items = [[wert, beschriftung]] */
function multi(path, items) {
  const box = el("div", "checks");
  for (const [v, t] of items) {
    const l = el("label", "chk");
    const i = document.createElement("input");
    i.type = "checkbox"; i.checked = getPath(D, path).includes(v);
    i.addEventListener("change", () => {
      const arr = getPath(D, path).filter((x) => x !== v);
      if (i.checked) arr.push(v);
      setPath(D, path, arr);
    });
    l.append(i, el("span", "", t));
    box.append(l);
  }
  return box;
}
const section = (t) => el("h3", "sec", t);
const note = (t) => el("p", "hint-text", t);
function button(label, fn, cls = "") {
  const b = el("button", cls, label); b.type = "button"; b.addEventListener("click", fn); return b;
}

/* Liste mit Zeilen (Weltuhren, Kalender, Orte) */
function listEditor(path, max, makeRow, blank, addLabel) {
  const wrap = el("div", "list");
  const draw = () => {
    wrap.innerHTML = "";
    const arr = getPath(D, path);
    arr.forEach((item, idx) => {
      const row = el("div", "lrow");
      for (const c of makeRow(item, idx)) row.append(c);
      row.append(button("×", () => { arr.splice(idx, 1); draw(); }, "x"));
      wrap.append(row);
    });
    if (arr.length < max) wrap.append(button(addLabel, () => { arr.push(blank()); draw(); }, "add"));
  };
  draw();
  return wrap;
}
function rowInput(item, key, placeholder, cls = "") {
  const i = document.createElement("input");
  i.type = "text"; i.value = item[key] || ""; i.placeholder = placeholder; i.className = cls;
  i.autocomplete = "off"; i.spellcheck = false;
  i.addEventListener("input", () => { item[key] = i.value; });
  return i;
}

/* ---------- Reiter ---------- */
const TABS = [
  ["general", "Allgemein"], ["design", "Design"], ["clock", "Uhr"], ["tasks", "Aufgaben"], ["calendar", "Kalender"],
  ["weather", "Wetter"], ["focus", "Fokus und Sounds"], ["music", "Musik"], ["notes", "Notizen"], ["countdown", "Countdown"],
  ["background", "Hintergrund"], ["shortcuts", "Tastenkürzel"], ["data", "Daten und Ordner"],
];
const MODULES = [["clock", "Uhr und Begrüßung"], ["main", "Hauptaufgabe des Tages"], ["countdown", "Countdowns"], ["tasks", "Aufgaben"], ["notes", "Notiz"], ["events", "Termine"], ["weather", "Wetter"], ["focus", "Fokus-Timer"], ["player", "Spotify-Player"]];
const tzList = () => { try { return Intl.supportedValuesOf("timeZone"); } catch (e) { return []; } };

/* Inhalt je Reiter: BUILD.<id> = function (b) { … } in settings/look.js, general.js, time.js, sources.js */
const BUILD = {};

/* ---------- Dialog ---------- */
/* Zeichnet den Reiter neu. Bleibt man im selben Reiter (z. B. nach einem Klick auf ein Farbthema),
   bleibt auch die Scrollposition erhalten. Nur beim Reiterwechsel und beim Öffnen geht es nach oben. */
let drawnTab = null;
function draw() {
  const nav = $("tabs"), body = $("tab-body");
  const keep = drawnTab === curTab ? body.scrollTop : 0;
  nav.innerHTML = "";
  for (const [k, t] of TABS) {
    const b = el("button", k === curTab ? "on" : "", t);
    b.type = "button";
    b.addEventListener("click", () => { curTab = k; draw(); });
    nav.append(b);
  }
  body.innerHTML = "";
  BUILD[curTab](body);
  body.scrollTop = keep;
  drawnTab = curTab;
}

async function openSettings() {
  D = await loadSettings();
  D0 = structuredClone(D);
  $("save-msg").textContent = "";
  drawnTab = null;
  draw();
  $("settings").showModal();
}
function closeSettings() { $("settings").close(); }

const originOf = (u) => { try { return new URL(u).origin + "/*"; } catch (e) { return null; } };

async function saveFromDialog() {
  const msg = $("save-msg");
  msg.textContent = "";
  /* 1. Zugriff für neue Kalender-Hosts anfragen. Das muss direkt nach dem Klick passieren. */
  const origins = [...new Set(D.calendar.sources.map((s) => normalizeIcalUrl(s.url)).filter(Boolean).map(originOf).filter(Boolean))];
  if (origins.length) {
    const missing = [];
    for (const o of origins) if (!(await chrome.permissions.contains({ origins: [o] }))) missing.push(o);
    if (missing.length) {
      let ok = false;
      try { ok = await chrome.permissions.request({ origins: missing }); } catch (e) { ok = false; }
      if (!ok) { msg.textContent = "Ohne Zugriff auf den Kalender-Server kann Tagwerk den Kalender nicht lesen. Bitte erlauben."; return false; }
    }
  }
  /* 2. Zeitzonen prüfen */
  if (D.clock.tz && !validTz(D.clock.tz)) { msg.textContent = `Unbekannte Zeitzone: ${D.clock.tz}`; curTab = "clock"; draw(); return false; }
  D.clock.world = D.clock.world.filter((w) => w.tz.trim());
  for (const w of D.clock.world) if (!validTz(w.tz.trim())) { msg.textContent = `Unbekannte Zeitzone: ${w.tz}`; curTab = "clock"; draw(); return false; }
  D.clock.world.forEach((w) => { w.tz = w.tz.trim(); w.label = (w.label || "").trim() || tzCity(w.tz); });
  /* 3. Orte suchen */
  const oldByQuery = new Map(D0.weather.places.map((p) => [p.query, p]));
  const places = [];
  for (const p of D.weather.places) {
    const q = (p.query || "").trim();
    if (!q) continue;
    const old = oldByQuery.get(q);
    if (old && old.lat) { places.push(old); continue; }
    try {
      const g = await geocode(q);
      if (!g) { msg.textContent = `Ort nicht gefunden: ${q}`; curTab = "weather"; draw(); return false; }
      places.push(g);
    } catch (e) { msg.textContent = "Ortssuche nicht erreichbar."; return false; }
  }
  D.weather.places = places;
  D.calendar.sources = D.calendar.sources.filter((s) => (s.url || "").trim()).map((s) => ({ name: (s.name || "").trim() || "Kalender", url: s.url.trim() }));
  /* 4. Speichern */
  const saved = await saveSettings(D);
  if (typeof syncPushSoon === "function") syncPushSoon();
  S = saved;
  await renderAll();
  return true;
}

/* Vorschau zurücknehmen, wenn ohne Speichern geschlossen wird */
let justSaved = false;
$("settings").addEventListener("close", () => {
  if (S && !justSaved) { applyTheme(S.appearance, S.background); paintBackground(S, false); }
  justSaved = false;
});
$("open-settings").addEventListener("click", openSettings);
$("settings-close").addEventListener("click", closeSettings);
$("settings-cancel").addEventListener("click", closeSettings);
$("settings-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (await saveFromDialog()) { justSaved = true; closeSettings(); }
});
