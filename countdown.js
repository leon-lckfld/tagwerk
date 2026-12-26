/* Countdowns bis zu drei Daten */
function daysUntil(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  const target = new Date(y, m - 1, d), now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target - today) / 86400000);
}
function cdText(n) {
  if (n === 0) return "Heute";
  const days = `${Math.abs(n)} ${Math.abs(n) === 1 ? "Tag" : "Tage"}`;
  return n > 0 ? days : `Vor ${Math.abs(n)} ${n === -1 ? "Tag" : "Tagen"}`;
}
onRender((s) => {
  const box = $("countdowns");
  box.textContent = "";
  for (const it of s.countdown.items) {
    const n = daysUntil(it.date);
    const c = el("div", "cd" + (n < 0 ? " past" : ""));
    c.title = new Date(it.date + "T00:00").toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" });
    c.append(el("div", "big", cdText(n)), el("div", "sub", it.label || "Countdown"));
    box.append(c);
  }
}, { on: ["countdown"] });
