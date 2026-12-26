/* Tageslinie: reine Rechnung ohne Seitenzugriffe, damit tests/ sie prüfen kann. */

/* Minuten seit Mitternacht des Tages. Zeiten davor und danach werden auf 0 und 1440 begrenzt (mehrtägige Termine). */
function dayMinute(t, day = new Date()) {
  const d = new Date(t);
  const key = (x) => x.getFullYear() * 10000 + x.getMonth() * 100 + x.getDate();
  if (key(d) < key(day)) return 0;
  if (key(d) > key(day)) return 1440;
  return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60;
}

/* Gezeigter Zeitraum in Stunden. Termine außerhalb der Einstellung erweitern ihn, damit keiner fehlt. */
function dayRange(events, from, to, day = new Date()) {
  let a = from, b = to;
  for (const e of events) {
    if (e.allDay) continue;
    a = Math.min(a, Math.floor(dayMinute(e.start, day) / 60));
    b = Math.max(b, Math.ceil(dayMinute(e.end, day) / 60));
  }
  return { from: a, to: b };
}
function dayPct(min, r) {
  return Math.min(100, Math.max(0, ((min - r.from * 60) / ((r.to - r.from) * 60)) * 100));
}
/* Beschriftete Stunden: höchstens etwa sechs, Beginn und Ende immer dabei */
function dayHours(r) {
  const span = r.to - r.from, step = [1, 2, 3, 4, 6].find((x) => span / x <= 5) || 6;
  const out = [r.from];
  for (let h = Math.ceil((r.from + 1) / step) * step; h < r.to; h += step) if (h - r.from >= step / 2 && r.to - h >= step / 2) out.push(h);
  return [...out, r.to];
}

/* Verteilt Strecken [a, b] auf Reihen, sodass sich in einer Reihe nichts überlappt. gap ist der Mindestabstand. */
function packRows(spans, gap = 0) {
  const ends = [];
  return spans.map(([a, b]) => {
    let row = ends.findIndex((end) => a >= end + gap);
    if (row < 0) row = ends.length;
    ends[row] = b;
    return row;
  });
}

/* Fokus-Phasen ab der aktuellen, als Zeiten. Pausierte Sitzungen werden so gezeigt, als ginge es jetzt weiter. */
function focusSpans(st, now) {
  if (!st || !st.steps) return [];
  const out = [];
  let t = now;
  for (let i = st.i; i < st.steps.length; i++) {
    const full = st.steps[i].min * 60000;
    const left = i > st.i ? full : st.running ? Math.max(0, st.endsAt - now) : st.left ?? full;
    if (st.steps[i].type === "focus") out.push({ start: i === st.i ? t + left - full : t, end: t + left, current: i === st.i });
    t += left;
  }
  return out;
}

if (typeof module !== "undefined") module.exports = { dayMinute, dayRange, dayPct, dayHours, packRows, focusSpans };
