/* Statistik der abgeschlossenen Fokus-Sessions */
async function showStats() {
  const { focusLog: mine = {}, statsOthers = {} } = await store.get(["focusLog", "statsOthers"]);
  const focusLog = { ...mine };
  for (const [d, x] of Object.entries(statsOthers.log || {})) { const c = focusLog[d] || { s: 0, m: 0 }; focusLog[d] = { s: c.s + x.s, m: c.m + x.m }; }
  const body = $("stats-body");
  body.innerHTML = "";
  const day = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return localDay(d); };
  const get = (k) => focusLog[k] || { s: 0, m: 0 };
  const sum = (n) => { let s = 0, m = 0; for (let i = 0; i < n; i++) { const x = get(day(i)); s += x.s; m += x.m; } return { s, m }; };
  const today = get(day(0)), week = sum(7), month = sum(30);
  let streak = 0, i = get(day(0)).s ? 0 : 1;
  while (i < 400 && get(day(i)).s) { streak++; i++; }
  const all = Object.values(focusLog).reduce((a, x) => ({ s: a.s + x.s, m: a.m + x.m }), { s: 0, m: 0 });
  const tile = (label, val, sub) => { const t = el("div", "tile"); t.append(el("div", "tile-v", val), el("div", "tile-l", label)); if (sub) t.append(el("div", "tile-s", sub)); return t; };
  const tiles = el("div", "tiles");
  tiles.append(
    tile("Heute", `${today.s}`, fmtMinutes(today.m) || "0 min"),
    tile("7 Tage", `${week.s}`, fmtMinutes(week.m) || "0 min"),
    tile("30 Tage", `${month.s}`, fmtMinutes(month.m) || "0 min"),
    tile("Serie", `${streak}`, streak === 1 ? "Tag in Folge" : "Tage in Folge"),
  );
  body.append(tiles);
  const max = Math.max(1, ...Array.from({ length: 14 }, (_, n) => get(day(13 - n)).m));
  const chart = el("div", "bars");
  for (let n = 13; n >= 0; n--) {
    const k = day(n), x = get(k);
    const col = el("div", "bar-col");
    const bar = el("div", "bar");
    bar.style.height = `${Math.round((x.m / max) * 100)}%`;
    bar.title = `${new Date(k + "T00:00").toLocaleDateString("de-DE", { day: "numeric", month: "long" })}: ${x.s} Sessions, ${fmtMinutes(x.m) || "0 min"}`;
    col.append(bar, el("div", "bar-l", String(new Date(k + "T00:00").getDate())));
    chart.append(col);
  }
  body.append(el("div", "hint-text", "Fokuszeit pro Tag, letzte 14 Tage"), chart);
  body.append(el("div", "hint-text", `Insgesamt: ${all.s} Sessions, ${fmtMinutes(all.m) || "0 min"}. Gezählt werden nur Sessions, die bis zum Ende durchgelaufen sind.`));
  if (!$("stats").open) $("stats").showModal();
}
$("focus-stats").addEventListener("click", showStats);
$("stats-close").addEventListener("click", () => $("stats").close());
$("stats-reset").addEventListener("click", async () => {
  if (!confirm("Die gesamte Fokus-Statistik dieses Profils löschen?")) return;
  await store.remove("focusLog"); showStats();
});
