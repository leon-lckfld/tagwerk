/* Minimaler iCal-Parser: liefert die Termine eines Tages (inkl. Wiederholungen, Zeitzonen, Ausnahmen) */
const ICS_DAYS = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];

function icsUnfold(text) { return text.replace(/\r?\n[ \t]/g, "").split(/\r?\n/); }

function icsSplit(line) {
  let inQ = false, idx = -1;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') inQ = !inQ;
    else if (c === ":" && !inQ) { idx = i; break; }
  }
  if (idx < 0) return null;
  const parts = line.slice(0, idx).split(";");
  const params = {};
  for (const p of parts.slice(1)) {
    const k = p.indexOf("=");
    if (k > 0) params[p.slice(0, k).toUpperCase()] = p.slice(k + 1).replace(/^"|"$/g, "");
  }
  return { name: parts[0].toUpperCase(), params, value: line.slice(idx + 1) };
}

function icsText(v) { return v.replace(/\\n/gi, " ").replace(/\\([,;\\])/g, "$1"); }
function icsLongText(v) { return v.replace(/\\n/gi, "\n").replace(/\\([,;\\])/g, "$1"); }

function icsDate(value, params) {
  const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?$/.exec(value.trim());
  if (!m) return null;
  return {
    allDay: params.VALUE === "DATE" || m[4] === undefined,
    wall: { y: +m[1], m: +m[2], d: +m[3], h: +(m[4] || 0), mi: +(m[5] || 0), s: +(m[6] || 0) },
    tz: m[7] ? "UTC" : (params.TZID || null),
  };
}

function tzOffsetMs(tz, utcMs) {
  const f = new Intl.DateTimeFormat("en-US", {
    timeZone: tz, hourCycle: "h23",
    year: "numeric", month: "numeric", day: "numeric",
    hour: "numeric", minute: "numeric", second: "numeric",
  });
  const p = Object.fromEntries(f.formatToParts(new Date(utcMs)).map((x) => [x.type, x.value]));
  const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
  return asUtc - Math.floor(utcMs / 1000) * 1000;
}

function icsToMs(dt) {
  const w = dt.wall;
  const local = () => new Date(w.y, w.m - 1, w.d, w.h, w.mi, w.s).getTime();
  if (dt.allDay || !dt.tz) return local();
  const guess = Date.UTC(w.y, w.m - 1, w.d, w.h, w.mi, w.s);
  if (dt.tz === "UTC") return guess;
  try {
    let off = tzOffsetMs(dt.tz, guess);
    off = tzOffsetMs(dt.tz, guess - off);
    return guess - off;
  } catch (e) { return local(); }
}

function icsDuration(v) {
  const m = /^P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(v.trim());
  if (!m) return 0;
  const [, w, d, h, mi, s] = m.map((x) => +x || 0);
  return (((w * 7 + d) * 24 + h) * 60 + mi) * 60000 + s * 1000;
}

function icsParseEvents(text) {
  const events = [];
  let cur = null, inAlarm = false;
  for (const line of icsUnfold(text)) {
    if (line === "BEGIN:VEVENT") { cur = { exdates: [], p: {} }; continue; }
    if (line === "END:VEVENT") { if (cur) events.push(cur); cur = null; continue; }
    if (!cur) continue;
    if (line === "BEGIN:VALARM") { inAlarm = true; continue; }
    if (line === "END:VALARM") { inAlarm = false; continue; }
    if (inAlarm) continue;
    const l = icsSplit(line);
    if (!l) continue;
    if (l.name === "EXDATE") {
      for (const v of l.value.split(",")) { const d = icsDate(v, l.params); if (d) cur.exdates.push(icsToMs(d)); }
    } else cur.p[l.name] = l;
  }
  return events;
}

function icsRuleMatches(rule, sw, pd) {
  const y = pd.getUTCFullYear(), m = pd.getUTCMonth() + 1, d = pd.getUTCDate(), wd = pd.getUTCDay();
  const sd = Date.UTC(sw.y, sw.m - 1, sw.d);
  const interval = +rule.INTERVAL || 1;
  const dayNum = (ms) => Math.round(ms / 86400000);
  switch (rule.FREQ) {
    case "DAILY": return (dayNum(pd.getTime()) - dayNum(sd)) % interval === 0;
    case "WEEKLY": {
      const by = rule.BYDAY ? rule.BYDAY.split(",").map((x) => ICS_DAYS.indexOf(x.slice(-2))) : [new Date(sd).getUTCDay()];
      const wk = (ms) => Math.floor((dayNum(ms) + 3) / 7);
      return by.includes(wd) && (wk(pd.getTime()) - wk(sd)) % interval === 0;
    }
    case "MONTHLY": {
      if (((y - sw.y) * 12 + (m - sw.m)) % interval !== 0) return false;
      if (rule.BYDAY) {
        return rule.BYDAY.split(",").some((tok) => {
          if (ICS_DAYS.indexOf(tok.slice(-2)) !== wd) return false;
          const n = parseInt(tok, 10);
          if (isNaN(n)) return true;
          if (n > 0) return Math.ceil(d / 7) === n;
          const dim = new Date(Date.UTC(y, m, 0)).getUTCDate();
          return Math.ceil((dim - d + 1) / 7) === -n;
        });
      }
      const md = rule.BYMONTHDAY ? rule.BYMONTHDAY.split(",").map(Number) : [sw.d];
      return md.includes(d);
    }
    case "YEARLY": return (y - sw.y) % interval === 0 && m === sw.m && d === sw.d;
  }
  return false;
}

function eventsForDay(text, ref = new Date()) {
  const Y = ref.getFullYear(), M = ref.getMonth(), D = ref.getDate();
  const dayStart = new Date(Y, M, D).getTime();
  const dayEnd = new Date(Y, M, D + 1).getTime();
  const limit = Date.UTC(Y, M, D + 3);
  const all = icsParseEvents(text);
  const out = [];

  // Verschobene oder geänderte einzelne Termine einer Serie
  const overridden = new Set();
  for (const e of all) {
    if (e.p["RECURRENCE-ID"]) {
      const r = icsDate(e.p["RECURRENCE-ID"].value, e.p["RECURRENCE-ID"].params);
      if (r && e.p.UID) overridden.add(e.p.UID.value + "|" + icsToMs(r));
    }
  }

  const push = (e, start, end, allDay) => {
    if (start < dayEnd && (end > dayStart || (end === start && start >= dayStart))) {
      const link = (e.p.URL && e.p.URL.value) || (e.p["X-GOOGLE-CONFERENCE"] && e.p["X-GOOGLE-CONFERENCE"].value) || "";
      out.push({
        title: icsText(e.p.SUMMARY ? e.p.SUMMARY.value : "(ohne Titel)"), start, end, allDay,
        location: e.p.LOCATION ? icsText(e.p.LOCATION.value) : "",
        description: e.p.DESCRIPTION ? icsLongText(e.p.DESCRIPTION.value) : "",
        url: /^https?:\/\//i.test(link) ? link : "",
      });
    }
  };

  for (const e of all) {
    if (!e.p.DTSTART) continue;
    if (e.p.STATUS && e.p.STATUS.value === "CANCELLED") continue;
    const dt = icsDate(e.p.DTSTART.value, e.p.DTSTART.params);
    if (!dt) continue;
    const start = icsToMs(dt);
    let end;
    if (e.p.DTEND) { const de = icsDate(e.p.DTEND.value, e.p.DTEND.params); end = de ? icsToMs(de) : start; }
    else if (e.p.DURATION) end = start + icsDuration(e.p.DURATION.value);
    else end = dt.allDay ? new Date(dt.wall.y, dt.wall.m - 1, dt.wall.d + 1).getTime() : start;

    if (!e.p.RRULE || e.p["RECURRENCE-ID"]) { push(e, start, end, dt.allDay); continue; }

    const rule = Object.fromEntries(e.p.RRULE.value.split(";").map((kv) => kv.split("=")));
    const count = rule.COUNT ? +rule.COUNT : Infinity;
    let until = Infinity;
    if (rule.UNTIL) { const u = icsDate(rule.UNTIL, {}); if (u) until = u.allDay ? icsToMs(u) + 86400000 : icsToMs(u); }
    const spanDays = Math.round((end - start) / 86400000);
    const exd = new Set(e.exdates);
    let n = 0;

    for (let day = Date.UTC(dt.wall.y, dt.wall.m - 1, dt.wall.d); day <= limit; day += 86400000) {
      const pd = new Date(day);
      if (!icsRuleMatches(rule, dt.wall, pd)) continue;
      const occWall = { ...dt.wall, y: pd.getUTCFullYear(), m: pd.getUTCMonth() + 1, d: pd.getUTCDate() };
      const occStart = icsToMs({ ...dt, wall: occWall });
      if (occStart >= until) break;
      if (++n > count) break;
      if (exd.has(occStart)) continue;
      if (e.p.UID && overridden.has(e.p.UID.value + "|" + occStart)) continue;
      const occEnd = dt.allDay
        ? new Date(occWall.y, occWall.m - 1, occWall.d + spanDays).getTime()
        : occStart + (end - start);
      push(e, occStart, occEnd, dt.allDay);
    }
  }
  out.sort((a, b) => (b.allDay - a.allDay) || a.start - b.start);
  return out;
}

if (typeof module !== "undefined") module.exports = { eventsForDay };
