/* Tageslinie am unteren Rand: Tagesverlauf, Termine und Fokus-Sessions. Die Termine lädt events.js in evAll. */
/* Reihen für Terminnamen übereinander. In niedrigen Fenstern weniger, sonst fehlt der Platz für die Mitte. */
const labelRows = () => (innerHeight < 700 ? 1 : innerHeight < 820 ? 2 : 3);
let dlOpen = "";   // Schlüssel des angetippten Termins
let dlMinute = -1;
const evKey = (e) => `${e.start}|${e.title}|${e.calName || ""}`;

function toggleEvent(key) {
  dlOpen = dlOpen === key ? "" : key;
  renderDayline();
}

function eventButton(e, cls) {
  const b = el("button", cls), key = evKey(e);
  b.type = "button"; b.dataset.key = key;
  b.style.setProperty("--cal", e.color);
  b.setAttribute("aria-expanded", String(dlOpen === key));
  b.setAttribute("aria-label", e.allDay ? `${e.title}, ganztägig` : `${e.title}, ${hhmm(e.start)} bis ${hhmm(e.end)}`);
  b.append(el("span", "ev-title", e.title));
  b.addEventListener("click", () => toggleEvent(key));
  return b;
}

function renderBubble() {
  const box = $("event-bubble");
  const e = evAll.find((x) => evKey(x) === dlOpen);
  box.hidden = !e;
  if (!e) { dlOpen = ""; return; }
  const parts = [el("b", "", e.title), el("div", "sub", e.allDay ? "Ganztägig" : `${hhmm(e.start)} bis ${hhmm(e.end)}`)];
  if (e.location) parts.push(el("div", "sub", e.location));
  const text = (e.description || "").replace(/\s+/g, " ").trim();
  if (text) parts.push(el("div", "sub", text.length > 220 ? text.slice(0, 220) + " …" : text));
  if (S.calendar.sources.length > 1 && e.calName) parts.push(el("div", "sub", e.calName));
  const url = safeHttpUrl(e.url);
  if (url) { const a = el("a", "", "Link öffnen"); a.href = url; a.target = "_blank"; a.rel = "noopener"; parts.push(a); }
  box.replaceChildren(...parts);
  const anchor = $$("#dayline [data-key]").find((b) => b.dataset.key === dlOpen);
  const left = anchor ? anchor.getBoundingClientRect().left - $("line").getBoundingClientRect().left : 0;
  box.style.left = `${Math.max(0, Math.min(left, $("line").clientWidth - box.offsetWidth))}px`;
}

function renderDayline() {
  if (!S || !S.modules.events) return;
  const line = $("line"), width = line.clientWidth;
  if (!width) return;
  const focused = document.activeElement && document.activeElement.dataset.key;
  const day = new Date();
  dlMinute = Math.floor(day.getTime() / 60000);
  const timed = evAll.filter((e) => !e.allDay);
  const r = dayRange(timed, S.calendar.from, S.calendar.to, day);
  const pct = (t) => dayPct(dayMinute(t, day), r);

  $("event-allday").replaceChildren(...evAll.filter((e) => e.allDay).map((e) => eventButton(e, "allday")));

  const list = $("event-list");
  const items = timed.map((e) => {
    const b = eventButton(e, "ev" + (e.end < day ? " past" : "")), a = pct(e.start), z = pct(e.end);
    b.style.left = `${a}%`; b.style.width = `max(8px, ${z - a}%)`;
    b.append(el("span", "stem"), el("span", "bar"));
    return { b, a, z };
  });
  list.replaceChildren(...items.map((x) => x.b));
  const lanes = packRows(items.map((x) => [x.a, x.z]));
  const labels = items.map((x) => {
    const w = x.b.firstChild.offsetWidth, l = Math.max(0, Math.min((x.a / 100) * width, width - w));
    return [l, l + w];
  });
  // Von rechts nach links verteilt: Frühere Termine stehen höher, so kreuzt keine Hilfslinie einen Namen
  const maxRows = labelRows(), // Bei nur einer Reihe gibt es nichts zu kreuzen, dann behält der frühere Termin seinen Namen
    rows = maxRows === 1 ? packRows(labels, 14) : packRows(labels.map(([a, z]) => [-z, -a]).reverse(), 14).reverse();
  items.forEach((x, i) => {
    x.b.style.setProperty("--row", Math.min(rows[i], maxRows - 1));
    x.b.style.setProperty("--lane", lanes[i]);
    x.b.style.setProperty("--shift", `${labels[i][0] - (x.a / 100) * width}px`);
    x.b.classList.toggle("nolabel", rows[i] >= maxRows);
    x.b.classList.toggle("up", rows[i] + lanes[i] > 0);
    x.b.title = rows[i] >= maxRows ? x.b.getAttribute("aria-label") : "";
  });
  line.style.setProperty("--rows", Math.min(maxRows, Math.max(1, ...rows.map((x) => x + 1))) - 1);
  line.style.setProperty("--lanes", Math.max(0, ...lanes));

  $("line-hours").replaceChildren(...dayHours(r).map((h) => { const s = el("span", "", String(h)); s.style.left = `${dayPct(h * 60, r)}%`; return s; }));
  line.style.setProperty("--now", `${pct(day)}%`);

  /* Fokus: die laufende Sitzung, sonst bei geöffnetem Timer der Plan */
  const active = !!(pomo && pomo.steps);
  const plan = active ? pomo : openPanel === "focus" ? { steps: buildPlan(S.focus).steps, i: 0, running: false } : null;
  $("line-focus").replaceChildren(...focusSpans(plan, day.getTime()).map((x) => {
    const s = el("span", active && x.current ? "current" : ""), a = pct(x.start);
    s.style.left = `${a}%`; s.style.width = `${pct(x.end) - a}%`;
    return s;
  }).filter((s) => parseFloat(s.style.width) > 0));

  if (focused) { const b = $$("#dayline [data-key]").find((x) => x.dataset.key === focused); if (b) b.focus(); }
  renderBubble();
}

onRender(renderDayline, { on: ["calendar", "modules", "focus", "appearance"] });
onTick(() => { if (Math.floor(Date.now() / 60000) !== dlMinute) renderDayline(); });
onStorage(["pomo"], renderDayline);
addEventListener("resize", () => renderDayline());
new ResizeObserver(() => renderDayline()).observe($("line"));
document.fonts.ready.then(renderDayline);
document.addEventListener("click", (e) => {
  // composedPath, weil der angeklickte Knopf hier schon neu gezeichnet sein kann
  if (dlOpen && !e.composedPath().some((n) => (n.dataset && n.dataset.key) || n.id === "event-bubble")) toggleEvent(dlOpen);
});
