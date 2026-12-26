/* Akzentfarben und Schriftarten. DM Sans liegt der Erweiterung bei, die übrigen Schriften kommen vom Computer.
   Es wird nichts aus dem Internet geladen. Alle anderen Farben stehen als Variablen in newtab.css. */
const FONTS = {
  brand: ['"Tagwerk DM Sans", system-ui, "Segoe UI", Roboto, sans-serif', "DM Sans"],
  system: ['system-ui, "Segoe UI", Roboto, sans-serif', "Systemschrift"],
  serif: ['Georgia, "Times New Roman", serif', "Georgia"],
};
/* Alle Farben sind hell genug für dunkle Schrift darauf und heben sich vom abgedunkelten Bild ab */
const ACCENTS = {
  orange: ["#FFA24D", "Orange"], coral: ["#FF8E7F", "Koralle"], yellow: ["#FFD65C", "Gelb"],
  green: ["#8FE0A8", "Grün"], blue: ["#9CC2FF", "Blau"], violet: ["#CDB4FF", "Violett"],
};

/* app = settings.appearance */
function applyTheme(app) {
  const root = document.documentElement.style;
  root.setProperty("--accent", (ACCENTS[app.accent] || ACCENTS.orange)[0]);
  root.setProperty("--font", (FONTS[app.font] || FONTS.brand)[0]);
}

/* Abdunklung über dem Bild. dim: 0 bis 100 (Einstellung), lum: Helligkeit des Bildes von 0 bis 1.
   Oben, in der Mitte und unten unterschiedlich stark, damit das Bild sichtbar und der Text lesbar bleibt.
   Helle Bilder werden zusätzlich abgedunkelt, sonst verschwindet weiße Schrift. */
function shadeStops(dim, lum = 0) {
  const k = dim / 35, extra = dim ? Math.max(0, Math.min(.32, (lum - .3) * .8)) : 0;
  return [.3, .12, .2, .58].map((a) => Math.round(Math.min(.88, a * k + extra) * 100) / 100);
}
function applyShade(dim, lum) {
  const [a, b, c, d] = shadeStops(dim, lum).map((x) => `rgba(10,14,30,${x})`);
  document.documentElement.style.setProperty("--shade", `linear-gradient(180deg,${a} 0%,${b} 45%,${c} 68%,${d} 100%)`);
}
/* Helligkeit einer Farbe (#rrggbb) von 0 bis 1 */
function hexLum(hex) {
  if (!/^#[0-9a-f]{6}$/i.test(hex || "")) return 0;
  const n = parseInt(hex.slice(1), 16);
  return (.299 * (n >> 16) + .587 * ((n >> 8) & 255) + .114 * (n & 255)) / 255;
}

if (typeof module !== "undefined") module.exports = { ACCENTS, FONTS, shadeStops, hexLum };
