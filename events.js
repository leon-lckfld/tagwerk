/* Termine des Tages aus beliebigen iCal-Links (Google, Proton, Outlook, Nextcloud, ...), nur lesend */
const ICAL_TTL = 10 * 60 * 1000;
const ICAL_STALE = 7 * 24 * 3600 * 1000; // so lange hilft der letzte Stand bei einem Ausfall
const CAL_COLORS = ["#6ab0ff", "#ffb347", "#7ddc9a", "#d896ff", "#ff8a8a"];
const evPoller = poller(5 * 60 * 1000, () => { if (S && S.modules.events) loadEvents(S); });
let evSeq = 0, evFirst = true;
let evAll = []; // Termine von heute, auch für den Fokusmodus

/* webcal:// ist nur eine andere Schreibweise für https:// */
function normalizeIcalUrl(u) {
  u = String(u || "").trim().replace(/^webcals?:\/\//i, "https://");
  try {
    const x = new URL(u);
    return x.protocol === "https:" || x.protocol === "http:" ? x.href : "";
  } catch (e) { return ""; }
}
function originPattern(u) { return new URL(u).origin + "/*"; }

/* Liefert { text } oder bei einem Ausfall den letzten Stand als { text, ts, error }. Ohne letzten Stand wirft es. */
async function fetchIcs(url) {
  const { icalCache = {} } = await store.get("icalCache");
  const hit = icalCache[url];
  if (hit && Date.now() - hit.ts < ICAL_TTL) return { text: hit.text };
  try { return { text: await downloadIcs(url) }; }
  catch (error) {
    if (hit && Date.now() - hit.ts < ICAL_STALE) return { text: hit.text, ts: hit.ts, error };
    throw error;
  }
}
async function downloadIcs(url) {
  const res = await fetchT(url, { credentials: "omit" });
  if (!res.ok) throw new Error("HTTP " + res.status);
  const text = await res.text();
  if (!/BEGIN:VCALENDAR/i.test(text.slice(0, 3000))) throw new Error("KEIN_ICAL");
  await changeCache("icalCache", (c) => {
    c[url] = { ts: Date.now(), text };
    const keep = (S.calendar.sources || []).map((x) => normalizeIcalUrl(x.url));
    for (const k of Object.keys(c)) if (!keep.includes(k)) delete c[k];
  });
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

function renderEvents(events, errors, s, complete) {
  const list = $("event-list"), status = $("event-status");
  list.innerHTML = "";
  const view = s.calendar.view;
  const now = Date.now();
  const fmt = hhmm;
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
  if (complete && !events.length && !errors.length) lines.push("Heute keine Termine.");
  status.textContent = [...errors, ...lines].join("\n");
}

async function loadEvents(s) {
  const seq = ++evSeq;
  const sources = s.calendar.sources.map((x, i) => ({ ...x, url: normalizeIcalUrl(x.url), color: CAL_COLORS[i % CAL_COLORS.length] })).filter((x) => x.url);
  if (!sources.length) { $("event-list").innerHTML = ""; $("event-status").textContent = "Kalender-Link in den Einstellungen eintragen."; return; }
  const events = [], errors = [];
  const show = (complete) => {
    if (seq !== evSeq) return; // inzwischen läuft ein neuerer Abruf
    const shown = events.filter((e) => !(s.calendar.hideAllDay && e.allDay));
    shown.sort((a, b) => (b.allDay - a.allDay) || a.start - b.start);
    evAll = shown;
    if (typeof fmRefresh === "function") fmRefresh();
    renderEvents(shown, errors, s, complete);
  };
  const first = evFirst;
  await Promise.all(sources.map(async (src) => {
    try {
      const r = await fetchIcs(src.url);
      for (const e of eventsForDay(r.text)) events.push({ ...e, color: src.color, calName: src.name });
      if (r.error) errors.push(`${await errorFor(src, r.error)} ${standText(r.ts)}.`);
    } catch (e) { errors.push(await errorFor(src, e)); }
    if (first) show(false); // beim ersten Laden nicht auf den langsamsten Kalender warten
  }));
  if (seq === evSeq) evFirst = false;
  show(true);
}

onRender(async (s) => {
  evPoller.stop();
  if (!s.modules.events) return;
  evFirst = true;
  evPoller.start();
  await loadEvents(s);
}, { net: true });
