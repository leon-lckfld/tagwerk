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

/* ---------- Aktuelle Einstellungen und Rendern ---------- */
let S = null;
const renderers = [];
function onRender(fn) { renderers.push(fn); }

function applyModules() {
  for (const [k, on] of Object.entries(S.modules)) {
    $$(`[data-module="${k}"]`).forEach((n) => n.classList.toggle("off", !on));
  }
}

async function renderAll() {
  S = await loadSettings();
  applyModules();
  if (typeof applyTheme === "function") applyTheme(S.appearance);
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
