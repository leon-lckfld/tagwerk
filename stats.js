/* Statistik der abgeschlossenen Fokus-Sessions, als eigene Ansicht über dem Hintergrundbild */
const STAT_DAYS = 14;
let statDay = 0; // gewählter Tag, 0 = heute, 1 = gestern …

/* "1 h 40" für die großen Zahlen */
function bigMinutes(m) {
  const h = Math.floor(m / 60), r = Math.round(m % 60);
  return h ? `${h} h${r ? ` ${String(r).padStart(2, "0")}` : ""}` : `${r} min`;
}
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

async function drawStats() {
  const { focusLog = {}, doneLog = {}, statsOthers = {} } = await store.get(["focusLog", "doneLog", "statsOthers"]);
  // Eigene Zahlen und die anderer Profile aus dem Tagwerk-Ordner zusammenzählen
  const log = { ...focusLog };
  for (const [d, x] of Object.entries(statsOthers.log || {})) { const c = log[d] || { s: 0, m: 0 }; log[d] = { s: c.s + x.s, m: c.m + x.m }; }
  const key = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return localDay(d); };
  const get = (n) => log[key(n)] || { s: 0, m: 0 };
  const total = (list) => list.reduce((a, x) => ({ s: a.s + x.s, m: a.m + x.m }), { s: 0, m: 0 });
  const last = (n) => total(Array.from({ length: n }, (_, i) => get(i)));

  const cur = get(statDay), date = new Date(key(statDay) + "T00:00");
  const done = [...(doneLog[key(statDay)] || []), ...((statsOthers.done || {})[key(statDay)] || [])];
  $("stats-time").textContent = bigMinutes(cur.m);
  $("stats-day").textContent = [statDay ? date.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" }) : "Heute",
    plural(cur.s, "Session", "Sessions"), ...(done.length ? [plural(done.length, "Aufgabe erledigt", "Aufgaben erledigt")] : [])].join(" · ");
  $("stats-day").title = done.join("\n");

  const max = Math.max(1, ...Array.from({ length: STAT_DAYS }, (_, n) => get(n).m));
  const bars = $("stats-bars"), focused = bars.contains(document.activeElement);
  bars.replaceChildren(...Array.from({ length: STAT_DAYS }, (_, i) => {
    const n = STAT_DAYS - 1 - i, x = get(n), d = new Date(key(n) + "T00:00");
    const b = el("button", "bar-col"); b.type = "button";
    b.setAttribute("aria-pressed", String(n === statDay));
    b.setAttribute("aria-label", `${d.toLocaleDateString("de-DE", { day: "numeric", month: "long" })}: ${plural(x.s, "Session", "Sessions")}, ${bigMinutes(x.m)}`);
    const bar = el("span", "bar"); bar.style.height = `${(x.m / max) * 100}%`;
    const track = el("span", "bar-track"); track.append(bar);
    b.append(track, el("span", "bar-l", `${d.toLocaleDateString("de-DE", { weekday: "short" })}\n${d.getDate()}`));
    b.addEventListener("click", () => { statDay = n; drawStats(); });
    return b;
  }));
  if (focused) bars.querySelector('[aria-pressed="true"]').focus();

  let streak = 0, i = get(0).s ? 0 : 1;
  while (i < 400 && get(i).s) { streak++; i++; }
  const tile = (value, label, sub) => { const t = el("div"); t.append(el("div", "big", value), el("div", "sub", label), el("div", "sub", sub)); return t; };
  const sum = (label, x) => tile(bigMinutes(x.m), label, plural(x.s, "Session", "Sessions"));
  $("stats-tiles").replaceChildren(tile(plural(streak, "Tag", "Tage"), "Serie", "in Folge"),
    sum("7 Tage", last(7)), sum("30 Tage", last(30)), sum("Insgesamt", total(Object.values(log))));
}

async function showStats() {
  statDay = 0;
  await drawStats();
  if (!$("stats").open) $("stats").showModal();
}
$("focus-stats").addEventListener("click", showStats);
$("stats-close").addEventListener("click", () => $("stats").close());
$("stats-reset").addEventListener("click", async () => {
  if (!confirm("Die gesamte Fokus-Statistik dieses Profils löschen?")) return;
  await store.remove("focusLog"); drawStats();
});
