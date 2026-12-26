/* Termine des Tages aus beliebigen iCal-Links (Google, Proton, Outlook, Nextcloud, ...), nur lesend */
const ICAL_EVERY = 30 * 1000; // Abstand der Abrufe im sichtbaren Tab
const ICAL_TTL = ICAL_EVERY - 5000; // mehrere Tabs teilen sich einen Abruf
const ICAL_PAUSE = 5 * 60 * 1000; // Pause, wenn der Anbieter bremst
const ICAL_STALE = 7 * 24 * 3600 * 1000; // so lange hilft der letzte Stand bei einem Ausfall
const CAL_COLORS = ["#9CC2FF", "#8FE0A8", "#CDB4FF", "#FFD65C", "#FF8E7F"];
const evPoller = poller(ICAL_EVERY, () => { if (S && S.modules.events) loadEvents(S); });
let evSeq = 0, evFirst = true;
let evAll = []; // Termine von heute, gezeichnet in dayline.js

/* Nur https, damit Kalender nie unverschlüsselt übertragen werden. webcal:// ist nur eine andere Schreibweise dafür. */
function normalizeIcalUrl(u) {
  u = String(u || "").trim().replace(/^webcals?:\/\//i, "https://");
  try {
    const x = new URL(u);
    return x.protocol === "https:" ? x.href : "";
  } catch (e) { return ""; }
}
function originPattern(u) { return new URL(u).origin + "/*"; }

/* Liefert { text } oder bei einem Ausfall den letzten Stand als { text, ts, error }. Ohne letzten Stand wirft es. */
async function fetchIcs(url) {
  const { icalCache = {}, icalSeen = {} } = await store.get(["icalCache", "icalSeen"]);
  const hit = icalCache[url] && { text: icalCache[url].text, ts: Math.max(icalCache[url].ts, icalSeen[url] || 0) };
  if (hit && Date.now() - hit.ts < ICAL_TTL) return { text: hit.text };
  try { return { text: await downloadIcs(url, hit && hit.text) }; }
  catch (error) {
    if (hit && Date.now() - hit.ts < ICAL_STALE) return { text: hit.text, ts: hit.ts, error };
    throw error;
  }
}
function dropOldCalendars(c) {
  const keep = S.calendar.sources.map((x) => normalizeIcalUrl(x.url));
  for (const k of Object.keys(c)) if (!keep.includes(k)) delete c[k];
}
/* Bremst ein Anbieter (429 oder 503), fragt dieser Tab ihn fünf Minuten lang nicht mehr */
const icalWait = {};
async function downloadIcs(url, known) {
  if (Date.now() < (icalWait[url] || 0)) throw new Error("PAUSE");
  // no-cache fragt immer beim Server nach. Unverändertes muss er dann nicht noch einmal schicken.
  const res = await fetchT(url, { credentials: "omit", cache: "no-cache" });
  if (res.status === 429 || res.status === 503) icalWait[url] = Date.now() + ICAL_PAUSE;
  if (!res.ok) throw new Error("HTTP " + res.status);
  const text = await res.text();
  if (!/BEGIN:VCALENDAR/i.test(text.slice(0, 3000))) throw new Error("KEIN_ICAL");
  if (text === known) { await changeCache("icalSeen", (c) => { c[url] = Date.now(); dropOldCalendars(c); }); return text; } // nicht alle 30 Sekunden den ganzen Kalender schreiben
  await changeCache("icalCache", (c) => {
    c[url] = { ts: Date.now(), text };
    dropOldCalendars(c);
  });
  return text;
}

async function errorFor(src, e) {
  const name = src.name || "Kalender";
  try {
    const granted = await chrome.permissions.contains({ origins: [originPattern(src.url)] });
    if (!granted) return `${name}: Zugriff fehlt. In den Einstellungen unter Dienste erlauben.`;
  } catch (x) { /* weiter */ }
  if (e.message === "KEIN_ICAL") return `${name}: Der Link liefert keinen Kalender. Ist es die iCal-Adresse (.ics)?`;
  if (/HTTP (401|403|404)/.test(e.message)) return `${name}: Link ungültig oder abgelaufen (${e.message}).`;
  return `${name}: nicht erreichbar.`;
}

async function loadEvents(s) {
  const seq = ++evSeq;
  const sources = s.calendar.sources.map((x, i) => ({ ...x, url: normalizeIcalUrl(x.url), color: CAL_COLORS[i % CAL_COLORS.length] })).filter((x) => x.url);
  const events = [], errors = s.calendar.sources.filter((x) => /^http:/i.test(x.url)).map((x) => `${x.name || "Kalender"}: Der Link beginnt mit http. Tagwerk lädt nur noch https.`);
  if (!sources.length) { evAll = []; $("event-status").textContent = errors.join("\n"); renderDayline(); return; }
  const show = () => {
    if (seq !== evSeq) return; // inzwischen läuft ein neuerer Abruf
    const shown = events.filter((e) => !(s.calendar.hideAllDay && e.allDay));
    shown.sort((a, b) => (b.allDay - a.allDay) || a.start - b.start);
    evAll = shown;
    $("event-status").textContent = errors.join("\n");
    renderDayline();
  };
  const first = evFirst;
  await Promise.all(sources.map(async (src) => {
    try {
      const r = await fetchIcs(src.url);
      for (const e of eventsForDay(r.text)) events.push({ ...e, color: src.color, calName: src.name });
      if (r.error) errors.push(`${await errorFor(src, r.error)} ${standText(r.ts)}.`);
    } catch (e) { errors.push(await errorFor(src, e)); }
    if (first) show(); // beim ersten Laden nicht auf den langsamsten Kalender warten
  }));
  if (seq === evSeq) evFirst = false;
  show();
}

onRender(async (s) => {
  evPoller.stop();
  if (!s.modules.events) return;
  evFirst = true;
  evPoller.start();
  await loadEvents(s);
}, { net: true, on: ["calendar", "modules"] });
