/* Symbolleiste am linken Bildschirmrand: Elemente, die auf "Versteckt" stehen, liegen hier als Symbol.
   Ein Klick blendet das Element für diesen Tab ein oder wieder aus. Welche Elemente hierher wandern,
   stellst du in den Einstellungen unter Allgemein ein (Eingeblendet, Versteckt, Deaktiviert). */
const DOCK_ITEMS = [
  ["focus", "timer", "Fokus-Timer"], ["tasks", "tasks", "Aufgaben"], ["events", "calendar", "Termine"],
  ["notes", "note", "Notiz"], ["player", "music", "Spotify"], ["weather", "weather", "Wetter"],
  ["countdown", "hourglass", "Countdowns"], ["main", "star", "Hauptaufgabe"], ["clock", "clock", "Uhr und Begrüßung"],
];
let dockSig = "";

function renderDock() {
  const nav = $("dock");
  const items = DOCK_ITEMS.filter(([k]) => modState(k) === "hidden");
  nav.hidden = !items.length;
  document.body.classList.toggle("has-dock", items.length > 0);
  const sig = items.map(([k]) => k).join();
  if (sig !== dockSig) {
    dockSig = sig;
    nav.textContent = "";
    for (const [k, icon, title] of items) {
      const b = iconBtn(icon, title, "dock-btn");
      b.id = `dock-${k}`;
      b.append(el("span", "badge"));
      b.addEventListener("click", () => peekModule(k));
      nav.append(b);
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

/* Escape klappt eingeblendete Elemente wieder zu, solange man nicht gerade tippt */
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || !peek.size || !S) return;
  if (document.querySelector("dialog[open]") || !$("fm").hidden) return;
  const t = e.target;
  if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
  peek.clear();
  applyModules();
});
