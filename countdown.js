/* Countdowns bis zu drei Daten */
function daysUntil(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  const target = new Date(y, m - 1, d), now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target - today) / 86400000);
}
function cdText(n) {
  if (n === 0) return "heute";
  if (n === 1) return "noch 1 Tag";
  if (n > 1) return `noch ${n} Tage`;
  return n === -1 ? "seit 1 Tag" : `seit ${-n} Tagen`;
}
onRender((s) => {
  const box = $("countdowns");
  box.innerHTML = "";
  if (!s.modules.countdown) return;
  for (const it of s.countdown.items) {
    const n = daysUntil(it.date);
    const c = el("div", "cd" + (n < 0 ? " past" : ""));
    c.append(el("div", "cd-label", it.label || "Countdown"), el("div", "cd-days", cdText(n)),
      el("div", "cd-date", new Date(it.date + "T00:00").toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" })));
    box.append(c);
  }
});
