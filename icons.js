/* Symbole als Inline-SVG (24 × 24, Strich in currentColor). Kein Abruf aus dem Internet.
   ico("pause") liefert ein <svg>, setIcon(knopf, "play") tauscht das Symbol eines Knopfs.
   Knöpfe mit data-icon="…" im HTML bekommen ihr Symbol beim Laden automatisch. */
const ICONS = {
  play: '<path d="M7 4.5v15l12.5-7.5z" fill="currentColor" stroke="none"/>',
  pause: '<rect x="6" y="4.5" width="4" height="15" rx="1.2" fill="currentColor" stroke="none"/><rect x="14" y="4.5" width="4" height="15" rx="1.2" fill="currentColor" stroke="none"/>',
  next: '<path d="M5 5l10 7-10 7z" fill="currentColor" stroke="none"/><path d="M18.5 5v14"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/>',
  expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  shrink: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
  stats: '<path d="M5 20v-7M12 20V5M19 20v-11"/>',
  breath: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
};

function ico(name) {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("viewBox", "0 0 24 24");
  s.setAttribute("aria-hidden", "true");
  s.setAttribute("class", "ico");
  s.setAttribute("fill", "none");
  s.setAttribute("stroke", "currentColor");
  s.setAttribute("stroke-width", "2");
  s.setAttribute("stroke-linecap", "round");
  s.setAttribute("stroke-linejoin", "round");
  s.innerHTML = ICONS[name] || "";
  return s;
}

/* Symbol eines Knopfs setzen. title ist zugleich Tooltip und Name für Screenreader. */
function setIcon(btn, name, title) {
  if (btn.dataset.iconNow !== name) {
    btn.querySelectorAll("svg.ico").forEach((n) => n.remove());
    btn.prepend(ico(name));
    btn.dataset.iconNow = name;
  }
  if (title !== undefined) { btn.title = title; btn.setAttribute("aria-label", title); }
}

document.querySelectorAll("[data-icon]").forEach((b) => {
  setIcon(b, b.dataset.icon, b.getAttribute("title") || undefined);
});
