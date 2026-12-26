/* Einstellungen: Leiste am rechten Rand. Jede Änderung gilt sofort und wird gleich gespeichert.
   Hier stehen Bausteine und Rahmen, die fünf Bereiche in settings/*.js tragen sich in BUILD ein. */
let curTab = "start";
const TABS = [["start", "Start", "home"], ["look", "Aussehen", "image"], ["services", "Dienste", "link"], ["focus", "Fokus", "timer"], ["general", "Allgemein", "gear"]];
const BUILD = {}; // BUILD.<Bereich> = () => [Elemente]

const getPath = (o, p) => p.split(".").reduce((a, k) => (a == null ? a : a[k]), o);
function setPath(o, p, v) { const ks = p.split("."); const last = ks.pop(); ks.reduce((a, k) => a[k], o)[last] = v; }

function say(text) { $("set-msg").textContent = text || ""; }

/* Einen Wert speichern und nur das neu zeichnen, was davon abhängt.
   value darf eine Funktion des aktuellen Werts sein, damit schnelle Klicks sich nicht überschreiben. */
async function commit(path, value) {
  await updateSettings((s) => setPath(s, path, typeof value === "function" ? value(getPath(s, path)) : value));
  await renderAll(false);
  $$("#tab-body details").forEach((d) => d.refresh && d.refresh());
}

/* ---------- Bausteine ---------- */
let fieldNo = 0;
function row(label, control, suffix) {
  const r = el("label", "row"), ctl = el("span", "ctl");
  control.id = control.id || `set-${++fieldNo}`;
  r.htmlFor = control.id;
  ctl.append(control);
  if (suffix) ctl.append(suffix);
  r.append(el("span", "", label), ctl);
  return r;
}
function section(title, ...items) { const s = el("section", "sec"); s.append(el("h2", "", title), ...items); return s; }
const note = (t) => el("p", "note", t);
function button(label, fn, cls = "btn") { const b = el("button", cls, label); b.type = "button"; b.addEventListener("click", fn); return b; }
function btns(...list) { const d = el("div", "btns"); d.append(...list); return d; }
function input(type, value, placeholder = "") {
  const i = document.createElement("input");
  i.type = type; i.value = value ?? ""; i.autocomplete = type === "password" ? "new-password" : "off"; i.spellcheck = false;
  if (placeholder) { i.placeholder = placeholder; i.setAttribute("aria-label", placeholder); }
  return i;
}
/* invert: Der Schalter zeigt das Gegenteil des gespeicherten Werts */
function toggle(path, label, { invert = false } = {}) {
  const i = input("checkbox"); i.className = "switch"; i.setAttribute("role", "switch");
  i.checked = !!getPath(S, path) !== invert;
  i.addEventListener("change", () => commit(path, i.checked !== invert));
  return row(label, i);
}
function number(path, label, min, max, suffix, after) {
  const i = input("number", getPath(S, path)); i.min = min; i.max = max;
  i.addEventListener("change", async () => {
    const n = Math.round(Number(i.value));
    if (i.value !== "" && Number.isFinite(n)) await commit(path, Math.min(max, Math.max(min, n)));
    i.value = getPath(S, path);
    if (after) after();
  });
  return row(label, i, suffix);
}
function text(path, label, { type = "text", placeholder = "", width = 180 } = {}) {
  const i = input(type, getPath(S, path), placeholder); i.style.width = `${width}px`; i.setAttribute("aria-label", label);
  i.addEventListener("change", () => commit(path, i.value.trim()));
  return row(label, i);
}
function select(path, label, options, { after, extra } = {}) {
  const s = document.createElement("select");
  for (const [v, t] of options) s.append(new Option(t, v));
  s.value = String(getPath(S, path));
  s.addEventListener("change", async () => { await commit(path, s.value); if (after) after(); });
  return row(label, s, extra);
}
/* Regler: live() zeigt die Wirkung schon beim Ziehen, gespeichert wird beim Loslassen */
function slider(path, label, live) {
  const i = input("range", getPath(S, path)); i.min = 0; i.max = 100; i.value = getPath(S, path);
  if (live) i.addEventListener("input", () => live(Number(i.value)));
  i.addEventListener("change", () => commit(path, Number(i.value)));
  return row(label, i);
}
/* Mehrfachauswahl für Listen. items = [[wert, beschriftung]] */
function chips(path, legend, items) {
  const f = el("fieldset"), box = el("div", "chips");
  for (const [v, t] of items) {
    const l = el("label", "chip"), i = input("checkbox"); i.className = "sr"; i.checked = getPath(S, path).includes(v);
    i.addEventListener("change", () => {
      const on = i.checked;
      commit(path, (list) => { const rest = list.filter((x) => x !== v); return on ? [...rest, v] : rest; });
    });
    l.append(i, t); box.append(l);
  }
  f.append(el("legend", "leg", legend), box);
  return f;
}
/* Einfachauswahl mit Bild oder Farbe. items = [[wert, beschriftung, CSS-Hintergrund]] */
function picks(path, legend, items, cls, after) {
  const f = el("fieldset"), box = el("div", cls + "s"), name = `pick-${++fieldNo}`;
  for (const [v, t, bg] of items) {
    const l = el("label", cls), i = input("radio"), sw = el("i"); i.className = "sr"; i.name = name; i.checked = getPath(S, path) === v; i.setAttribute("aria-label", t);
    sw.style.background = bg; l.title = t;
    i.addEventListener("change", async () => { await commit(path, v); if (after) after(); });
    l.append(i, sw); if (cls === "pic") l.append(el("span", "", t));
    box.append(l);
  }
  f.append(el("legend", "sr", legend), box);
  return f;
}
/* Liste mit Zeilen (Countdowns, Weltuhren, Kalender). Unvollständige Zeilen bleiben stehen, werden aber noch nicht gespeichert.
   makeRow(item, save) liefert die Felder, blank() eine leere Zeile, removable löscht mit dem Kreuz */
function listEditor(path, max, makeRow, blank, addLabel) {
  const wrap = el("div"), items = structuredClone(getPath(S, path));
  const save = () => commit(path, structuredClone(items));
  const draw = (focusLast) => {
    wrap.textContent = "";
    items.forEach((item, idx) => {
      const r = el("div", "lrow"), more = el("div"), x = el("button", "ibtn"); x.type = "button"; setIcon(x, "close", "Entfernen");
      x.addEventListener("click", () => { items.splice(idx, 1); save(); draw(); });
      r.append(...makeRow(item, save, more), x);
      wrap.append(r, more);
      if (focusLast && idx === items.length - 1) r.querySelector("input").focus();
    });
    if (items.length < max) wrap.append(button(addLabel, () => { items.push(blank()); draw(true); }, "link"));
  };
  draw();
  return wrap;
}
function rowInput(item, key, placeholder, save, { type = "text", wide = false, check } = {}) {
  const i = input(type, item[key], placeholder); if (wide) i.className = "wide";
  i.addEventListener("change", () => {
    const v = i.value.trim(), problem = check && check(v);
    say(problem || "");
    if (problem) return;
    item[key] = v; save();
  });
  return i;
}
/* Aufklappbare Zeile für einen Dienst. status() liefert [Text, verbunden] */
function service(title, status, ...body) {
  const d = el("details"), s = el("summary"), dot = el("span", "dot"), t = el("span", "t"), sub = el("span", "sub"), box = el("div", "det");
  t.append(el("b", "", title), sub); s.append(dot, t, ico("down")); box.append(...body); d.append(s, box);
  d.refresh = () => { const [tx, on] = status(); sub.textContent = tx; dot.classList.toggle("on", on); };
  d.refresh();
  return d;
}

/* ---------- Leiste ---------- */
function drawSettings(keepScroll = false) {
  const nav = $("tabs"), body = $("tab-body"), top = keepScroll ? body.scrollTop : 0;
  if (!nav.childNodes.length) {
    for (const [k, t, icon] of TABS) {
      const b = el("button", "", t); b.type = "button"; b.dataset.tab = k; b.prepend(ico(icon));
      b.addEventListener("click", () => { curTab = k; say(""); drawSettings(); });
      nav.append(b);
    }
  }
  $$("button", nav).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.tab === curTab)));
  body.replaceChildren(...BUILD[curTab]());
  body.scrollTop = top;
}

function openSettings() {
  say("");
  drawSettings();
  if (!$("settings").open) $("settings").showModal();
}
$("open-settings").addEventListener("click", openSettings);
$("settings-close").addEventListener("click", () => $("settings").close());
/* Klick neben die Leiste schließt sie */
$("settings").addEventListener("mousedown", (e) => { if (e.target === $("settings") && e.clientX < $("settings").getBoundingClientRect().left) $("settings").close(); });
/* Ein noch nicht verlassenes Feld speichert beim Schließen */
$("settings").addEventListener("close", () => { if (document.activeElement) document.activeElement.blur(); });
