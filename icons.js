/* Symbole als Inline-SVG (24 × 24, Strich in currentColor). Kein Abruf aus dem Internet.
   ico("pause") liefert ein <svg>, setIcon(knopf, "play") tauscht das Symbol eines Knopfs.
   Knöpfe mit data-icon="…" im HTML bekommen ihr Symbol beim Laden automatisch. */
const ICONS = {
  play: '<path d="M7 4.5v15l12.5-7.5z" fill="currentColor" stroke="none"/>',
  pause: '<rect x="6" y="4.5" width="4" height="15" rx="1.2" fill="currentColor" stroke="none"/><rect x="14" y="4.5" width="4" height="15" rx="1.2" fill="currentColor" stroke="none"/>',
  next: '<path d="M5 5l10 7-10 7z" fill="currentColor" stroke="none"/><path d="M18.5 5v14"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/>',
  expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  stats: '<path d="M5 20v-7M12 20V5M19 20v-11"/>',
  breath: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  gear: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  edit: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>',
  star: '<path d="M12 4l2.4 5 5.5.7-4 3.8 1 5.5-4.9-2.7-4.9 2.7 1-5.5-4-3.8 5.5-.7z"/>',
  list: '<path d="M10 6h10M10 12h10M10 18h10"/><path d="M3.5 6l1.2 1.2L7 5M3.5 12l1.2 1.2L7 11M3.5 18l1.2 1.2L7 17"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>',
  home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
  image: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 16l5-5 4 4 3-3 6 5"/>',
  link: '<path d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.7-5.7l-1.2 1.2"/><path d="M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.7 5.7l1.2-1.2"/>',
  sunrise: '<path d="M3 19h18M7 15a5 5 0 0 1 10 0M12 9V3M9 6l3-3 3 3"/>',
  sunset: '<path d="M3 19h18M7 15a5 5 0 0 1 10 0M12 3v6M9 6l3 3 3-3"/>',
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

/* Wettersymbol in Farbe. Nachts steht der Mond statt der Sonne. */
const SKY = {
  sun: '<circle cx="12" cy="12" r="5" fill="#FFC44D" stroke="none"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" stroke="#FFC44D"/>',
  moon: '<path d="M19 14.5A7.8 7.8 0 0 1 9.5 5 7.8 7.8 0 1 0 19 14.5z" fill="#FFE3A3" stroke="none"/>',
  sunBehind: '<circle cx="9" cy="9" r="4.5" fill="#FFC44D" stroke="none"/><path d="M9 1.2v1.3M1.2 9h1.3M3.5 3.5l.9.9M14.5 3.5l-.9.9" stroke="#FFC44D"/>',
  moonBehind: '<path d="M14 9.8A6 6 0 0 1 7 2.8a6 6 0 1 0 7 7z" fill="#FFE3A3" stroke="none"/>',
  cloud: '<path d="M9 20h9a3.6 3.6 0 0 0 .4-7.2A5.4 5.4 0 0 0 8 13.6 3.2 3.2 0 0 0 9 20z" fill="#F1F4FB" stroke="none"/>',
  high: '<path d="M8 16h9a3.6 3.6 0 0 0 .4-7.2A5.4 5.4 0 0 0 7 9.6 3.2 3.2 0 0 0 8 16z" fill="#F1F4FB" stroke="none"/>',
  rain: '<path d="M8.5 18.5l-1 3M12.8 18.5l-1 3M17 18.5l-1 3" stroke="#9CC2FF"/>',
  snow: '<path d="M8 19v.1M12.5 19v.1M17 19v.1M10 22v.1M15 22v.1" stroke="#CFE3FF"/>',
  bolt: '<path d="M13 14l-3 4.5h3.5L11.5 23" stroke="#FFC44D"/>',
  fog: '<path d="M4 9h13M7 13h13M4 17h13" stroke="#F1F4FB"/>',
};
function skyIcon(code, night = false) {
  const s = ico("");
  s.setAttribute("class", "sky");
  s.innerHTML = code === 0 ? (night ? SKY.moon : SKY.sun)
    : code <= 2 ? (night ? SKY.moonBehind : SKY.sunBehind) + SKY.cloud
    : code === 3 ? SKY.high : code <= 48 ? SKY.fog
    : code >= 95 ? SKY.high + SKY.bolt
    : (code >= 71 && code <= 77) || code === 85 || code === 86 ? SKY.high + SKY.snow : SKY.high + SKY.rain;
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
