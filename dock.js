/* Symbole an den Bildschirmrändern für Elemente, die auf "Versteckt" stehen.
   Jedes Element hat seinen festen Platz: oben links Timer, links Mitte Spotify, unten links Aufgaben,
   unten Mitte Notiz, unten rechts Termine, oben rechts Wetter, rechts Mitte Countdowns (und Uhr, Hauptaufgabe).
   Ein Symbol erscheint nur, wenn das Element eingerichtet ist (z. B. Todoist-Token, Kalender, Orte).
   Ein Klick blendet das Element direkt neben seinem Symbol ein und wieder aus, Esc blendet alles aus.
   In den Einstellungen (Allgemein) stellst du je Element Eingeblendet, Versteckt oder Deaktiviert ein. */
const DOCK_ITEMS = [
  // [Element, Symbol, Name, Platz]
  ["focus", "timer", "Fokus-Timer", "tl"],
  ["player", "music", "Spotify", "lm"],
  ["tasks", "tasks", "Aufgaben", "bl"],
  ["notes", "note", "Notiz", "bc"],
  ["events", "calendar", "Termine", "br"],
  ["weather", "weather", "Wetter", "tr"],
  ["countdown", "hourglass", "Countdowns", "rm"],
  ["main", "star", "Hauptaufgabe", "rm"],
  ["clock", "clock", "Uhr und Begrüßung", "rm"],
];
const DOCK_POSITIONS = ["tl", "lm", "bl", "bc", "br", "tr", "rm"];
const dockPos = (k) => (DOCK_ITEMS.find((x) => x[0] === k) || [])[3] || "";

/* Ist das Element so weit eingerichtet, dass es etwas zu zeigen hat? */
function dockConfigured(k) {
  switch (k) {
    case "player": return !!S.music.clientId;
    case "tasks": return !!S.tasks.token;
    case "events": return S.calendar.sources.length > 0;
    case "weather": return S.weather.places.length > 0;
    case "countdown": return S.countdown.items.length > 0;
    default: return true;
  }
}

/* Plätze, deren eingeblendete Karten sich überdecken würden: Öffnet man eine, schließt die andere */
const DOCK_CLASH = { tl: ["lm"], lm: ["tl", "bl"], bl: ["lm"], tr: ["rm"], rm: ["tr", "br", "rm"], br: ["rm"] };
function dockToggle(k) {
  if (!peek.has(k)) {
    const clash = DOCK_CLASH[dockPos(k)] || [];
    for (const o of [...peek]) if (o !== k && clash.includes(dockPos(o))) peek.delete(o);
  }
  peekModule(k);
}

let dockSig = "";
function renderDock() {
  const root = $("dock");
  const items = DOCK_ITEMS.filter(([k]) => modState(k) === "hidden" && dockConfigured(k));
  root.hidden = !items.length;
  document.body.classList.toggle("has-dock", items.length > 0);
  const sig = items.map(([k]) => k).join();
  if (sig !== dockSig) {
    dockSig = sig;
    root.textContent = "";
    for (const pos of DOCK_POSITIONS) {
      const here = items.filter((x) => x[3] === pos);
      if (!here.length) continue;
      const grp = el("div", "dock-grp");
      grp.dataset.pos = pos;
      for (const [k, icon, title] of here) {
        const b = iconBtn(icon, title, "dock-btn");
        b.id = `dock-${k}`;
        b.append(el("span", "badge"));
        b.addEventListener("click", () => dockToggle(k));
        grp.append(b);
      }
      root.append(grp);
    }
  }
  for (const [k] of items) {
    const b = $(`dock-${k}`);
    const open = peek.has(k);
    b.classList.toggle("on", open);
    b.setAttribute("aria-pressed", String(open));
  }
}

/* Kleine Zusatzanzeige am Symbol, z. B. die Restzeit des Timers oder ein Punkt, wenn Musik läuft */
function dockBadge(k, text, cls) {
  const b = $(`dock-${k}`);
  if (!b) return;
  const s = b.querySelector(".badge");
  if (s.textContent !== (text || "")) s.textContent = text || "";
  b.classList.toggle("live", !!cls);
}

/* Escape blendet eingeblendete Elemente wieder aus, solange man nicht gerade tippt */
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || !peek.size || !S) return;
  if (document.querySelector("dialog[open]") || !$("fm").hidden) return;
  const t = e.target;
  if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
  peek.clear();
  applyModules();
});
