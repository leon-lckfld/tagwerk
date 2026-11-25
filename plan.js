/* Fokus-Plan wie bei den Fokus-Sitzungen der Windows-Uhr:
   Entweder legst du die Zahl der Sessions fest oder die Gesamtzeit.
   Pausen gibt es nur ZWISCHEN den Sessions, nach der letzten Session endet der Plan ohne Pause. */

function fmtMinutes(m) {
  m = Math.round(m);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60), r = m % 60;
  return r ? `${h} h ${r} min` : `${h} h`;
}

function buildPlan(f) {
  const S = Math.max(1, f.focusMin), B = Math.max(1, f.breakMin), L = Math.max(1, f.longBreakMin);
  const every = f.longEvery || 0;
  const breakAfter = (i) => (every > 0 && i % every === 0 ? { type: "long", min: L } : { type: "short", min: B });
  const sessionMins = [];
  const breaks = [];

  if (f.mode === "total") {
    // Gesamtzeit: so viele Sessions, wie hineinpassen. Der Rest landet in der letzten Session,
    // sodass die Summe genau der gewählten Gesamtzeit entspricht.
    let remaining = Math.max(1, f.totalMin);
    for (let i = 1; i <= 48; i++) {
      const brk = breakAfter(i);
      const after = remaining - S - brk.min;
      if (after >= 5) { sessionMins.push(S); breaks.push(brk); remaining = after; }
      else { sessionMins.push(Math.max(1, remaining)); break; }
    }
  } else {
    const n = Math.max(1, f.sessions);
    for (let i = 1; i <= n; i++) {
      sessionMins.push(S);
      if (i < n) breaks.push(breakAfter(i));
    }
  }

  const steps = [];
  sessionMins.forEach((min, i) => {
    steps.push({ type: "focus", min });
    if (breaks[i]) steps.push(breaks[i]);
  });
  const totalMin = steps.reduce((a, x) => a + x.min, 0);
  return { steps, sessions: sessionMins.length, breaks: breaks.length, sessionMins, totalMin,
    longBreaks: breaks.filter((b) => b.type === "long").length };
}

function describePlan(p) {
  const n = p.sessions;
  const uniform = p.sessionMins.every((x) => x === p.sessionMins[0]);
  let t = `${n} ${n === 1 ? "Session" : "Sessions"}`;
  t += uniform ? ` à ${p.sessionMins[0]} min` : `, die letzte ${p.sessionMins[n - 1]} min`;
  if (p.breaks) {
    t += `, ${p.breaks} ${p.breaks === 1 ? "Pause" : "Pausen"}`;
    if (p.longBreaks) t += ` (${p.longBreaks} lange)`;
  } else {
    t += ", keine Pause";
  }
  return `${t}, gesamt ${fmtMinutes(p.totalMin)}`;
}

if (typeof module !== "undefined") module.exports = { buildPlan, describePlan, fmtMinutes };
