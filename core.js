/* Gemeinsame Helfer für die Neuer-Tab-Seite */

const $ = (id) => document.getElementById(id);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const store = {
  get: (k) => chrome.storage.local.get(k),
  set: (o) => chrome.storage.local.set(o),
  remove: (k) => chrome.storage.local.remove(k),
};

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

/* ---------- Zentrale Ereignisse ----------
   Statt dass jedes Modul eigene Listener und Timer anlegt, melden sich die Module hier an.
   onStorage(["pomo"], fn)  Änderungen im lokalen Speicher (fn bekommt die Änderungen)
   onVisible(fn)            der Tab wird wieder sichtbar
   onTick(fn)               alle 500 ms (Timer-Anzeigen)
   poller(ms, fn)           regelmäßig neu laden, nur bei sichtbarem Tab und zusätzlich beim Zurückkehren */
const hub = { storage: [], visible: [], tick: [] };
const hubRun = (fn, arg) => { try { const r = fn(arg); if (r && r.catch) r.catch((e) => console.error(e)); } catch (e) { console.error(e); } };
function onStorage(keys, fn) { hub.storage.push({ keys, fn }); }
function onVisible(fn) { hub.visible.push(fn); }
function onTick(fn) { hub.tick.push(fn); }
chrome.storage.onChanged.addListener((ch, area) => {
  if (area !== "local") return;
  for (const h of hub.storage) if (h.keys.some((k) => k in ch)) hubRun(h.fn, ch);
});
document.addEventListener("visibilitychange", () => {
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
function onRender(fn) { renderers.push(fn); }

/* Sichtbarkeit je Element: "off" (ausgeschaltet), "hidden" (nur Symbol am Rand), "shown" (immer da).
   Versteckte Elemente lassen sich über ihr Symbol für diesen Tab einblenden (peek). */
const peek = new Set();
function modState(k) { return !S.modules[k] ? "off" : S.dock[k] === "hidden" ? "hidden" : "shown"; }
function modVisible(k) { const st = modState(k); return st === "shown" || (st === "hidden" && peek.has(k)); }
function applyModules() {
  for (const k of Object.keys(S.modules)) {
    const st = modState(k);
    $$(`[data-module="${k}"]`).forEach((n) => {
      n.classList.toggle("off", st === "off");
      n.classList.toggle("tucked", st === "hidden" && !peek.has(k));
    });
  }
  if (typeof renderDock === "function") renderDock();
}
/* Element einblenden (true), ausblenden (false) oder umschalten (ohne Angabe) */
function peekModule(k, on) {
  if (on === undefined) on = !peek.has(k);
  if (on) peek.add(k); else peek.delete(k);
  applyModules();
}

async function renderAll() {
  S = await loadSettings();
  applyModules();
  if (typeof applyTheme === "function") applyTheme(S.appearance, S.background);
  for (const r of renderers) {
    try { await r(S); } catch (e) { console.error("Render-Fehler", e); }
  }
  applyCollapse();
}

/* Einstellungen ändern und speichern. Der Rückgabewert ist der gespeicherte Stand. */
async function updateSettings(mutator) {
  const cur = await loadSettings();
  mutator(cur);
  S = await saveSettings(cur);
  if (typeof syncPushSoon === "function") syncPushSoon();
  return S;
}

/* ---------- Einklappen ---------- */
let uiState = { collapsed: {} };
async function loadUi() {
  const { ui } = await store.get("ui");
  uiState = ui && ui.collapsed ? ui : { collapsed: {} };
}
function applyCollapse() {
  $$("[data-collapsible]").forEach((n) => n.classList.toggle("collapsed", !!uiState.collapsed[n.dataset.collapsible]));
}
document.addEventListener("click", (e) => {
  const b = e.target.closest(".collapse");
  if (!b) return;
  const host = b.closest("[data-collapsible]");
  const key = host.dataset.collapsible;
  uiState.collapsed[key] = !uiState.collapsed[key];
  store.set({ ui: uiState });
  applyCollapse();
});
