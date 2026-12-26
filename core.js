/* Gemeinsame Helfer für die Neuer-Tab-Seite */

const $ = (id) => document.getElementById(id);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

function localDay(d = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function debounce(fn, ms) {
  let t;
  return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
}

function safeHttpUrl(u) {
  try { const x = new URL(u); return x.protocol === "https:" || x.protocol === "http:" ? x.href : ""; } catch (e) { return ""; }
}

/* Uhrzeit als "14:05" */
const hhmm = (t) => new Date(t).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });

/* "Stand 14:05", an anderen Tagen mit Datum. Kennzeichnet Angaben, die gerade nicht aktualisiert werden konnten */
function standText(ts, now = Date.now()) {
  const d = new Date(ts);
  const day = localDay(d) === localDay(new Date(now)) ? "" : d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" }) + ", ";
  return `Stand ${day}${hhmm(ts)}`;
}

/* fetch mit Zeitlimit, damit ein hängender Dienst als Ausfall erkannt wird. Schreiben bekommt mehr Zeit. */
function fetchT(url, opts = {}) {
  const ms = opts.method && opts.method !== "GET" ? 30000 : 15000;
  return fetch(url, { ...opts, signal: AbortSignal.timeout(ms) });
}

/* Zwischenspeicher ändern. Nacheinander (auch über Tabs hinweg), sonst überschreiben sich parallele Abrufe. */
function changeCache(key, mutate) {
  return navigator.locks.request("tagwerk-cache", async () => {
    const cur = (await store.get(key))[key] || {};
    mutate(cur);
    await store.set({ [key]: cur });
  });
}

/* ---------- Zentrale Ereignisse ----------
   Statt dass jedes Modul eigene Listener und Timer anlegt, melden sich die Module hier an.
   onStorage(["pomo"], fn)  Änderungen im lokalen Speicher (fn bekommt die Änderungen)
   onVisible(fn)            der Tab wird wieder sichtbar oder das Netz ist zurück
   onTick(fn)               alle 500 ms (Timer-Anzeigen)
   poller(ms, fn)           regelmäßig neu laden, nur bei sichtbarem Tab und zusätzlich beim Zurückkehren */
const hub = { storage: [], visible: [], tick: [] };
const hubRun = (fn, arg) => { try { const r = fn(arg); if (r && r.catch) r.catch((e) => console.error(e)); } catch (e) { console.error(e); } };
function onStorage(keys, fn) { hub.storage.push({ keys, fn }); }
function onVisible(fn) { hub.visible.push(fn); }
function onTick(fn) { hub.tick.push(fn); }
store.onChange(() => hub.storage.flatMap((h) => h.keys), (ch) => {
  for (const h of hub.storage) if (h.keys.some((k) => k in ch)) hubRun(h.fn, ch);
});
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") for (const fn of hub.visible) hubRun(fn);
});
window.addEventListener("online", () => {
  if (document.visibilityState === "visible") for (const fn of hub.visible) hubRun(fn);
});
setInterval(() => { for (const fn of hub.tick) hubRun(fn); }, 500);
function poller(ms, fn) {
  let timer = null, every = ms;
  onVisible(() => { if (timer) fn(); });
  return {
    /* start(neuerAbstand) ändert den Abstand, ohne sofort zu laden */
    start(newMs) { if (newMs) every = newMs; clearInterval(timer); timer = setInterval(() => { if (document.visibilityState === "visible") fn(); }, every); },
    stop() { clearInterval(timer); timer = null; },
    get ms() { return every; },
    get running() { return !!timer; },
  };
}

/* Erledigte Aufgaben des Tages (nur lokal, für "Heute geschafft") */
async function logDone(title) {
  if (!title) return;
  const { doneLog = {} } = await store.get("doneLog");
  const day = localDay();
  (doneLog[day] = doneLog[day] || []).push(String(title).slice(0, 120));
  for (const k of Object.keys(doneLog).sort().slice(0, -60)) delete doneLog[k];
  await store.set({ doneLog });
}

/* ---------- Aktuelle Einstellungen und Rendern ---------- */
let S = null;
const renderers = [];
/* on: Bereiche der Einstellungen, von denen die Anzeige abhängt. Ohne Angabe wird immer gezeichnet.
   net: true für alles, was auf einen Dienst wartet. Der Rest der Seite wartet darauf nicht. */
function onRender(fn, { net = false, on = null } = {}) { renderers.push({ fn, net, on }); }

/* Ausgeschaltete Elemente (Einstellungen, Start) verschwinden ganz */
function applyModules() {
  for (const k of Object.keys(S.modules)) {
    $$(`[data-module="${k}"]`).forEach((n) => n.classList.toggle("off", !S.modules[k]));
  }
}

/* Zeichnet die Seite. Mit force = false nur das, dessen Einstellungen sich seit dem letzten Mal geändert haben. */
let drawnSettings = {};
async function renderAll(force = true) {
  S = await loadSettings();
  const now = Object.fromEntries(Object.entries(S).map(([k, v]) => [k, JSON.stringify(v)]));
  const todo = renderers.filter((r) => force || !r.on || r.on.some((k) => now[k] !== drawnSettings[k]));
  drawnSettings = now;
  applyModules();
  applyTheme(S.appearance);
  for (const { fn, net } of todo) {
    if (net) { hubRun(fn, S); continue; }
    try { await fn(S); } catch (e) { console.error("Render-Fehler", e); }
  }
}

/* Einstellungen ändern und speichern. Der Rückgabewert ist der gespeicherte Stand.
   Nacheinander, auch über Tabs hinweg, damit sich schnelle Änderungen nicht überschreiben. */
function updateSettings(mutator) {
  return navigator.locks.request("tagwerk-settings", async () => {
    const cur = await loadSettings();
    mutator(cur);
    S = await saveSettings(cur);
    if (typeof syncPushSoon === "function") syncPushSoon();
    return S;
  });
}
