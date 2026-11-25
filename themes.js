/* Farbthemes, Schriftarten und Stil-Vorlagen (Personas). Nutzt nur Systemschriften und lädt nichts aus dem Internet. */
const FONTS = {
  system: ['system-ui, "Segoe UI", Roboto, sans-serif', "Systemschrift"],
  mono: ['"JetBrains Mono", "Cascadia Code", "Fira Code", Consolas, "Courier New", monospace', "Monospace (Code-Look)"],
  serif: ['Georgia, "Times New Roman", serif', "Serif (klassisch)"],
  rounded: ['ui-rounded, "Nunito", "Varela Round", "Segoe UI", system-ui, sans-serif', "Rund und weich"],
  display: ['"Impact", "Haettenschweiler", "Arial Narrow Bold", "Arial Black", sans-serif', "Kräftig (Sport-Look)"],
};

/* Jede Variable steht in newtab.css. tone = hell oder dunkel, bestimmt Überlagerungen */
const THEMES = {
  dark: {
    name: "Dunkel", font: "system", tone: "dark",
    vars: { "--bg": "linear-gradient(135deg,#141a26,#1f2a3f)", "--fg": "#ffffff", "--muted": "rgba(255,255,255,.7)", "--glass": "rgba(20,22,28,.42)", "--accent": "#7cc4ff", "--on-accent": "#07131f", "--focus": "#3b82f6", "--break": "#22a06b", "--radius": "14px", "--blur": "14px" },
  },
  light: {
    name: "Hell", font: "system", tone: "light",
    vars: { "--bg": "linear-gradient(135deg,#eef2f8,#dde6f2)", "--fg": "#1a2230", "--muted": "rgba(26,34,48,.65)", "--glass": "rgba(255,255,255,.65)", "--accent": "#2563eb", "--on-accent": "#ffffff", "--focus": "#2563eb", "--break": "#15803d", "--radius": "14px", "--blur": "12px" },
  },
  hacker: {
    name: "Hacker", font: "mono", tone: "dark",
    vars: { "--bg": "#020804", "--fg": "#3dff7a", "--muted": "rgba(61,255,122,.62)", "--glass": "rgba(0,16,6,.82)", "--accent": "#3dff7a", "--on-accent": "#001a08", "--focus": "#0a8f3c", "--break": "#6a5acd", "--radius": "3px", "--blur": "0px", "--glow": "0 0 14px rgba(61,255,122,.55)", "--border": "rgba(61,255,122,.4)" },
  },
  cleangirl: {
    name: "Clean Girl", font: "rounded", tone: "light",
    vars: { "--bg": "linear-gradient(160deg,#f8f1ea,#efe3da 60%,#e7d6cc)", "--fg": "#4a3b36", "--muted": "rgba(74,59,54,.62)", "--glass": "rgba(255,255,255,.62)", "--accent": "#b98a78", "--on-accent": "#ffffff", "--focus": "#a9826f", "--break": "#8fa58a", "--radius": "24px", "--blur": "16px", "--border": "rgba(255,255,255,.9)" },
  },
  football: {
    name: "Fußball", font: "display", tone: "dark",
    vars: { "--bg": "repeating-linear-gradient(90deg,#0c6a33 0 80px,#0f7c3d 80px 160px)", "--fg": "#ffffff", "--muted": "rgba(255,255,255,.8)", "--glass": "rgba(6,50,24,.7)", "--accent": "#ffd60a", "--on-accent": "#1a1a1a", "--focus": "#d62828", "--break": "#1d70c8", "--radius": "10px", "--blur": "6px", "--border": "rgba(255,255,255,.35)" },
  },
  minimal: {
    name: "Minimal", font: "system", tone: "light",
    vars: { "--bg": "#fafafa", "--fg": "#161616", "--muted": "rgba(22,22,22,.55)", "--glass": "rgba(255,255,255,0)", "--accent": "#161616", "--on-accent": "#fafafa", "--focus": "#161616", "--break": "#5b8a72", "--radius": "6px", "--blur": "0px", "--border": "rgba(22,22,22,.16)", "--shadow": "none" },
  },
  ocean: {
    name: "Ozean", font: "system", tone: "dark",
    vars: { "--bg": "linear-gradient(160deg,#0b1f2e,#0f3a52 55%,#17607a)", "--fg": "#eaf8ff", "--muted": "rgba(234,248,255,.72)", "--glass": "rgba(6,24,38,.45)", "--accent": "#5fd3ff", "--on-accent": "#042233", "--focus": "#0e8fc4", "--break": "#2bb58c", "--radius": "16px", "--blur": "14px" },
  },
  sunset: {
    name: "Abendrot", font: "rounded", tone: "dark",
    vars: { "--bg": "linear-gradient(160deg,#2b1055,#7a2e6e 55%,#e8734a)", "--fg": "#fff6f0", "--muted": "rgba(255,246,240,.78)", "--glass": "rgba(36,10,48,.42)", "--accent": "#ffb36b", "--on-accent": "#2b1055", "--focus": "#c0398b", "--break": "#2f9e8f", "--radius": "18px", "--blur": "14px" },
  },
};

const _lum = (hex) => { const n = parseInt(hex.slice(1), 16); const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
const _rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };

function customVars(c) {
  const light = c.tone === "light";
  return {
    "--bg": `linear-gradient(135deg,${c.bg1},${c.bg2})`, "--fg": c.fg, "--muted": _rgba(c.fg, .68),
    "--glass": light ? "rgba(255,255,255,.62)" : "rgba(15,17,22,.45)", "--accent": c.accent,
    "--on-accent": _lum(c.accent) > .4 ? "#101010" : "#ffffff", "--focus": c.accent, "--break": "#3a9d6e",
    "--radius": "14px", "--blur": "12px",
  };
}

/* Setzt Farben, Schrift und Überlagerungen. app = settings.appearance */
function applyTheme(app) {
  const id = THEMES[app.theme] || app.theme === "custom" ? app.theme : "dark";
  const th = id === "custom" ? { tone: app.custom.tone, font: "system", vars: customVars(app.custom) } : THEMES[id];
  const root = document.documentElement;
  const keep = ["--glow", "--border", "--shadow"];
  for (const k of keep) root.style.removeProperty(k);
  for (const [k, v] of Object.entries(th.vars)) root.style.setProperty(k, v);
  const light = th.tone === "light";
  if (!th.vars["--border"]) root.style.setProperty("--border", light ? "rgba(0,0,0,.12)" : "rgba(255,255,255,.14)");
  root.style.setProperty("--tint", light ? "rgba(0,0,0,.06)" : "rgba(255,255,255,.08)");
  root.style.setProperty("--tint2", light ? "rgba(0,0,0,.11)" : "rgba(255,255,255,.15)");
  root.style.setProperty("--tint3", light ? "rgba(0,0,0,.2)" : "rgba(255,255,255,.3)");
  root.style.setProperty("--input", light ? "rgba(0,0,0,.05)" : "rgba(0,0,0,.28)");
  root.style.setProperty("--dlg", light ? "#fbfbfd" : (th.vars["--glass"] && id === "hacker" ? "#03140a" : "#1c2230"));
  root.style.setProperty("--shade", light ? "radial-gradient(ellipse at center,rgba(255,255,255,.05),rgba(255,255,255,.35))" : "radial-gradient(ellipse at center,rgba(0,0,0,.15),rgba(0,0,0,.5))");
  root.style.setProperty("--font", FONTS[app.font === "theme" ? th.font : app.font][0]);
  root.style.colorScheme = light ? "light" : "dark";
  root.dataset.theme = id;
}

/* Stil-Vorlagen: Farben, Schrift, Elemente. Zugangsdaten und Orte bleiben unberührt. */
const ALL = ["clock", "main", "tasks", "events", "weather", "focus", "player", "notes", "countdown"];
const mods = (on) => Object.fromEntries(ALL.map((k) => [k, on.includes(k)]));
const PERSONAS = {
  complete: { name: "Alles drin", desc: "Alle Elemente, dunkles Standarddesign.", theme: "dark", font: "theme", modules: mods(ALL), set: { "background.enabled": true, "clock.seconds": false, "calendar.view": "normal" } },
  hacker: { name: "Hacker", desc: "Grüne Schrift auf Schwarz, Monospace, Sekunden, kompakte Termine, kein Foto.", theme: "hacker", font: "theme", modules: mods(["clock", "main", "tasks", "events", "focus", "notes", "countdown"]), set: { "background.enabled": false, "background.useCustom": false, "clock.seconds": true, "clock.hour24": true, "calendar.view": "compact", "tasks.showProject": true } },
  cleangirl: { name: "Clean Girl", desc: "Weiche Beigetöne, runde Schrift, Wetter, Musik und Notiz.", theme: "cleangirl", font: "theme", modules: mods(["clock", "main", "tasks", "events", "weather", "player", "notes"]), set: { "background.enabled": false, "background.useCustom": false, "clock.seconds": false, "calendar.view": "normal" } },
  football: { name: "Fußball", desc: "Rasengrün mit gelbem Akzent, kräftige Schrift, Countdown und Fokus für den Spieltag.", theme: "football", font: "theme", modules: mods(["clock", "main", "tasks", "events", "weather", "focus", "countdown", "player"]), set: { "background.enabled": false, "background.useCustom": false, "clock.seconds": false, "calendar.view": "normal" } },
  minimal: { name: "Minimalist", desc: "Hell, ruhig, nur Uhr, Hauptaufgabe und Aufgaben.", theme: "minimal", font: "theme", modules: mods(["clock", "main", "tasks"]), set: { "background.enabled": false, "background.useCustom": false, "clock.seconds": false, "calendar.view": "compact", "tasks.max": 5 } },
  focus: { name: "Fokus pur", desc: "Ozeanblau, nur Uhr, Hauptaufgabe, Aufgaben und Fokus-Timer.", theme: "ocean", font: "theme", modules: mods(["clock", "main", "tasks", "focus"]), set: { "background.enabled": false, "clock.seconds": false } },
};
function applyPersona(s, id) {
  const p = PERSONAS[id];
  s.appearance.theme = p.theme; s.appearance.font = p.font;
  s.modules = { ...s.modules, ...p.modules };
  for (const [path, v] of Object.entries(p.set)) {
    const ks = path.split("."); const last = ks.pop();
    ks.reduce((a, k) => a[k], s)[last] = v;
  }
}
if (typeof module !== "undefined") module.exports = { THEMES, PERSONAS, FONTS };
