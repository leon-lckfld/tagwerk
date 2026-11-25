/* Termine des Tages aus beliebigen iCal-Links (Google, Proton, Outlook, Nextcloud, ...), nur lesend */
const ICAL_TTL = 10 * 60 * 1000;
const CAL_COLORS = ["#6ab0ff", "#ffb347", "#7ddc9a", "#d896ff", "#ff8a8a"];
let evTimer = null;

/* webcal:// ist nur eine andere Schreibweise für https:// */
function normalizeIcalUrl(u) {
  u = String(u || "").trim().replace(/^webcals?:\/\//i, "https://");
  try {
    const x = new URL(u);
    return x.protocol === "https:" || x.protocol === "http:" ? x.href : "";
  } catch (e) { return ""; }
}
function originPattern(u) { return new URL(u).origin + "/*"; }

async function fetchIcs(url) {
  const { icalCache = {} } = await store.get("icalCache");
  const hit = icalCache[url];
  if (hit && Date.now() - hit.ts < ICAL_TTL) return hit.text;
  const res = await fetch(url, { credentials: "omit" });
  if (!res.ok) throw new Error("HTTP " + res.status);
  const text = await res.text();
  if (!/BEGIN:VCALENDAR/i.test(text.slice(0, 3000))) throw new Error("KEIN_ICAL");
  icalCache[url] = { ts: Date.now(), text };
  const keep = (S.calendar.sources || []).map((x) => normalizeIcalUrl(x.url));
  for (const k of Object.keys(icalCache)) if (!keep.includes(k)) delete icalCache[k];
  await store.set({ icalCache });
  return text;
}

async function errorFor(src, e) {
  const name = src.name || "Kalender";
  try {
    const granted = await chrome.permissions.contains({ origins: [originPattern(src.url)] });
    if (!granted) return `${name}: Zugriff fehlt. In den Einstellungen unter Kalender erneut speichern und den Zugriff erlauben.`;
  } catch (x) { /* weiter */ }
  if (e.message === "KEIN_ICAL") return `${name}: Der Link liefert keinen Kalender. Ist es die iCal-Adresse (.ics)?`;
  if (/HTTP (401|403|404)/.test(e.message)) return `${name}: Link ungültig oder abgelaufen (${e.message}).`;
  return `${name}: nicht erreichbar.`;
}

function renderEvents(events, errors, s) {
  const list = $("event-list"), status = $("event-status");
  list.innerHTML = "";
  const view = s.calendar.view;
  const now = Date.now();
  const fmt = (ms) => new Date(ms).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
  const multi = s.calendar.sources.length > 1;
  $("events").dataset.view = view;
  for (const e of events.slice(0, 15)) {
    const li = el("li", (e.end < now && !e.allDay ? "past " : "") + `ev-${view}`);
    li.style.setProperty("--cal", e.color);
    const when = e.allDay ? "ganztägig" : `${fmt(e.start)} bis ${fmt(e.end)}`;
    li.append(el("span", "when", when));
    const what = el("span", "what");
    what.append(el("span", "ev-title", e.title));
    if (view !== "compact" && e.location) what.append(el("span", "ev-loc", e.location));
    if (view === "full") {
      if (e.description) {
        const d = e.description.replace(/\s+/g, " ").trim();
        what.append(el("span", "ev-desc", d.length > 260 ? d.slice(0, 260) + " …" : d));
      }
      const meta = el("span", "ev-meta");
      if (multi && e.calName) meta.append(el("span", "ev-cal", e.calName));
      const url = safeHttpUrl(e.url);
      if (url) { const a = el("a", "ev-link", "Link öffnen"); a.href = url; a.target = "_blank"; a.rel = "noopener"; meta.append(a); }
      if (meta.childNodes.length) what.append(meta);
    }
    li.append(what);
    list.append(li);
  }
  const lines = [];
  if (!events.length && !errors.length) lines.push("Heute keine Termine.");
  status.textContent = [...errors, ...lines].join("\n");
}

async function loadEvents(s) {
  const sources = s.calendar.sources.map((x, i) => ({ ...x, url: normalizeIcalUrl(x.url), color: CAL_COLORS[i % CAL_COLORS.length] })).filter((x) => x.url);
  if (!sources.length) { $("event-list").innerHTML = ""; $("event-status").textContent = "Kalender-Link in den Einstellungen eintragen."; return; }
  const events = [], errors = [];
  await Promise.all(sources.map(async (src) => {
    try {
      const text = await fetchIcs(src.url);
      for (const e of eventsForDay(text)) events.push({ ...e, color: src.color, calName: src.name });
    } catch (e) { errors.push(await errorFor(src, e)); }
  }));
  const shown = events.filter((e) => !(s.calendar.hideAllDay && e.allDay));
  shown.sort((a, b) => (b.allDay - a.allDay) || a.start - b.start);
  renderEvents(shown, errors, s);
}

onRender(async (s) => {
  clearInterval(evTimer);
  if (!s.modules.events) return;
  await loadEvents(s);
  evTimer = setInterval(() => { if (document.visibilityState === "visible") loadEvents(S); }, 5 * 60 * 1000);
});
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && S && S.modules.events) loadEvents(S); });
