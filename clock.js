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
  // Über formatToParts, weil "de-DE" nur die Stunde als "22 Uhr" formatiert
  const part = new Intl.DateTimeFormat("de-DE", { timeZone: tzOrUndef(tz), hour: "numeric", hourCycle: "h23" }).formatToParts(date).find((p) => p.type === "hour");
  return part ? Number(part.value) % 24 : date.getHours();
}
function dayIn(date, tz) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: tzOrUndef(tz), year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

/* Begrüßung je nach Tageszeit. Innerhalb eines Tagesabschnitts wechselt die Formulierung von Tag zu Tag,
   bleibt aber den ganzen Tag gleich (kein Flackern beim Sekundentakt). Ein "?" am Ende macht eine Frage daraus. */
const GREETINGS = [
  [5, ["Gute Nacht", "Noch wach?", "Späte Stunde"]],
  [9, ["Guten Morgen", "Moin", "Schönen guten Morgen"]],
  [12, ["Schönen Vormittag", "Guten Morgen", "Hallo"]],
  [14, ["Mahlzeit", "Schöne Mittagszeit", "Hallo"]],
  [18, ["Schönen Nachmittag", "Guten Tag", "Hallo"]],
  [22, ["Guten Abend", "Schönen Abend", "Feierabend in Sicht?"]],
  [24, ["Gute Nacht", "Schönen späten Abend", "Noch wach?"]],
];
function greetingFor(hour, day, name) {
  const list = (GREETINGS.find(([until]) => hour < until) || GREETINGS[GREETINGS.length - 1])[1];
  const n = Number(String(day).replace(/\D/g, "")) || 0;
  const text = list[n % list.length];
  const ask = text.endsWith("?"), base = ask ? text.slice(0, -1) : text;
  return name ? `${base}, ${name}${ask ? "?" : "."}` : `${base}${ask ? "?" : "."}`;
}

onRender((s) => {
  clearInterval(clockTimer);
  const c = s.clock;
  const world = $("worldclocks");
  world.textContent = "";
  const worldItems = c.world.map((w) => {
    const item = el("div", "wc");
    const t = el("span", "wc-time"), d = el("span", "wc-day");
    item.append(el("span", "", w.label || tzCity(w.tz)), t, d);
    world.append(item);
    return { w, t, d };
  });
  $("clock").classList.toggle("long", c.seconds || !c.hour24);
  const tick = () => {
    const now = new Date();
    $("clock").textContent = fmtClock(now, c.tz, c, c.seconds);
    $("fm-clock").textContent = fmtClock(now, c.tz, c, false);
    const date = new Intl.DateTimeFormat("de-DE", { timeZone: tzOrUndef(c.tz), weekday: "long", day: "numeric", month: "long" }).format(now);
    $("date").textContent = date + (c.tz ? ` · ${tzCity(c.tz)}` : "");
    $("fm-date").textContent = date;
    for (const { w, t, d } of worldItems) {
      t.textContent = fmtClock(now, w.tz, c, false);
      const mainDay = dayIn(now, c.tz), otherDay = dayIn(now, w.tz);
      d.textContent = otherDay > mainDay ? "morgen" : otherDay < mainDay ? "gestern" : "";
    }
  };
  tick();
  clockTimer = setInterval(tick, 1000);
}, { on: ["clock"] });
