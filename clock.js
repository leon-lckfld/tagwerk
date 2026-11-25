/* Uhr mit wählbarer Zeitzone und bis zu drei Weltuhren */
let clockTimer = null;

function validTz(tz) {
  if (!tz) return true;
  try { new Intl.DateTimeFormat("de-DE", { timeZone: tz }); return true; } catch (e) { return false; }
}
function tzOrUndef(tz) { return tz && validTz(tz) ? tz : undefined; }
function tzCity(tz) { return String(tz).split("/").pop().replace(/_/g, " "); }

function fmtClock(date, tz, c, withSeconds) {
  return new Intl.DateTimeFormat("de-DE", {
    timeZone: tzOrUndef(tz), hour: "2-digit", minute: "2-digit",
    second: withSeconds ? "2-digit" : undefined, hour12: !c.hour24,
  }).format(date);
}
function hourIn(date, tz) {
  return Number(new Intl.DateTimeFormat("de-DE", { timeZone: tzOrUndef(tz), hour: "numeric", hourCycle: "h23" }).format(date));
}
function dayIn(date, tz) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: tzOrUndef(tz), year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

onRender(async (s) => {
  clearInterval(clockTimer);
  if (!s.modules.clock) { document.title = document.title || "Neuer Tab"; return; }
  const c = s.clock;
  const world = $("worldclocks");
  world.innerHTML = "";
  const worldItems = c.world.map((w) => {
    const item = el("div", "wc");
    const t = el("span", "wc-time"), d = el("span", "wc-day");
    item.append(el("span", "wc-label", w.label || tzCity(w.tz)), t, d);
    world.append(item);
    return { w, t, d };
  });
  const tick = () => {
    const now = new Date();
    $("clock").textContent = fmtClock(now, c.tz, c, c.seconds);
    const h = hourIn(now, c.tz);
    const part = h < 5 ? "Gute Nacht" : h < 11 ? "Guten Morgen" : h < 18 ? "Guten Tag" : "Guten Abend";
    $("greeting").textContent = s.general.name ? `${part}, ${s.general.name}.` : `${part}.`;
    $("date").hidden = !c.date;
    if (c.date) {
      $("date").textContent = new Intl.DateTimeFormat("de-DE", {
        timeZone: tzOrUndef(c.tz), weekday: "long", day: "numeric", month: "long",
      }).format(now) + (c.tz ? `  ·  ${tzCity(c.tz)}` : "");
    }
    for (const { w, t, d } of worldItems) {
      t.textContent = fmtClock(now, w.tz, c, false);
      const mainDay = dayIn(now, c.tz), otherDay = dayIn(now, w.tz);
      d.textContent = otherDay > mainDay ? "morgen" : otherDay < mainDay ? "gestern" : "";
    }
  };
  tick();
  clockTimer = setInterval(tick, 1000);
});
